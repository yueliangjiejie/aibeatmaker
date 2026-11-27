// Static asset passthrough with baseline security headers.
// CSP allows only own-origin assets, the self-hosted Plausible script/beacon,
// and the Cloudflare Web Analytics beacon (injected by the zone in production);
// fonts are self-hosted, so no third-party origins are needed. Everything else
// (frames, forms, plugins) is denied.
//
// Also exposes /api/license/verify — a stateless license check for Beatmaker
// Pro. Keys look like: AIM1.<base64url(payload)>.<hmac-hex-32>, where the HMAC
// is computed over the base64url segment with LICENSE_SECRET (see
// wrangler secret put LICENSE_SECRET). Payload: { v, product, keyId, iat }.
const securityHeaders = {
  'content-security-policy': "default-src 'none'; script-src 'self' https://plausible.shipsolo.io https://static.cloudflareinsights.com; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'self' https://plausible.shipsolo.io https://cloudflareinsights.com; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'x-frame-options': 'DENY',
  'strict-transport-security': 'max-age=31536000; includeSubDomains',
  'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()'
};

const hashedAsset = /^[0-9a-f]{8}$/;
const staticFile = /\.(css|js|mjs|woff2?|png|ico|svg)$/i;

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function jsonResponse(object, init = {}) {
  return new Response(JSON.stringify(object), { ...init, headers: { 'content-type': 'application/json; charset=utf-8' } });
}

const hexOf = buffer => [...new Uint8Array(buffer)].map(byte => byte.toString(16).padStart(2, '0')).join('');

async function hmacHex(secret, message) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hexOf(await crypto.subtle.sign('HMAC', key, encoder.encode(message)));
}

function base64UrlDecode(value) {
  const b64 = value.replaceAll('-', '+').replaceAll('_', '/');
  const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
  return Uint8Array.from(atob(padded), char => char.charCodeAt(0));
}

async function handleLicenseVerify(request, env) {
  if (request.method !== 'POST') return jsonResponse({ valid: false, error: 'License endpoint accepts POST only.' }, { status: 405 });
  if (!env?.LICENSE_SECRET) return jsonResponse({ valid: false, error: 'License service is not configured yet.' }, { status: 501 });
  let body;
  try { body = await request.json(); } catch { return jsonResponse({ valid: false, error: 'Malformed request body.' }, { status: 400 }); }
  const key = String(body.key ?? '').trim();
  const parts = key.split('.');
  if (parts.length !== 3 || parts[0] !== 'AIM1' || !parts[1] || !parts[2]) {
    return jsonResponse({ valid: false, error: 'Key format: AIM1.<payload>.<signature>.' }, { status: 401 });
  }
  const [, payloadB64, signature] = parts;
  let payload;
  try {
    payload = JSON.parse(decoder.decode(base64UrlDecode(payloadB64)));
  } catch {
    return jsonResponse({ valid: false, error: 'Key payload is malformed.' }, { status: 401 });
  }
  const expected = (await hmacHex(env.LICENSE_SECRET, payloadB64)).slice(0, 32);
  if (expected === signature && payload.v === 1 && payload.product === 'aibeatmaker-pro') {
    return jsonResponse({ valid: true, product: payload.product, keyId: payload.keyId ?? null, issued: payload.iat ?? null });
  }
  return jsonResponse({ valid: false, error: 'Key is not recognized.' }, { status: 401 });
}

function withHeaders(response, status, immutable = false) {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(securityHeaders)) headers.set(name, value);
  if (immutable) headers.set('cache-control', 'public, max-age=31536000, immutable');
  return new Response(response.body, { status, statusText: response.statusText, headers });
}

export default {
  async fetch(request, env) {
    // Merge the plain-http duplicates Search Console discovered into the https origin.
    const url = new URL(request.url);
    if (url.hostname.startsWith('www.')) {
      url.hostname = url.hostname.slice(4);
      return Response.redirect(url.href, 301);
    }
    if (url.protocol === 'http:') {
      url.protocol = 'https:';
      return Response.redirect(url.href, 301);
    }
    // Stateless Pro license verification for app.js.
    if (url.pathname === '/api/license/verify') {
      const response = await handleLicenseVerify(request, env);
      return withHeaders(response, response.status);
    }
    let response = await env.ASSETS.fetch(request);
    // Serve the friendly 404 page for HTML navigations instead of a bare error.
    if (response.status === 404 && (request.headers.get('Accept') || '').includes('text/html')) {
      const page = await env.ASSETS.fetch(new Request(`${url.origin}/404.html`));
      return withHeaders(page, 404);
    }
    // build.sh appends an 8-char content hash (?v=) to asset URLs; those URLs are immutable.
    const immutable = staticFile.test(url.pathname) && hashedAsset.test(url.searchParams.get('v') ?? '');
    return withHeaders(response, response.status, immutable);
  }
};
