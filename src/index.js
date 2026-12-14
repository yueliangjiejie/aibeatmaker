import { handleLicenseVerify, handleLicenseWebhook } from './license.js';
import { handleCertificateIssue, handlePlanCatalog } from './subscription.js';

// Static asset passthrough with baseline security headers.
// CSP allows own-origin assets, the self-hosted Plausible script/beacon,
// the official Microsoft Clarity bootstrap (one inline-script hash) and the
// clarity.ms tag it loads, and the Cloudflare Web Analytics beacon (injected
// by the zone in production). Fonts are self-hosted. Everything else
// (frames, forms, plugins) is denied.
//
// Also exposes /api/license/verify — a signed license check with durable state for Beatmaker
// Pro. Keys look like: AIM1.<base64url(payload)>.<hmac-hex-32>, where the HMAC
// is computed over the base64url segment with LICENSE_SECRET (see
// wrangler secret put LICENSE_SECRET). Payload: { v, product, keyId, iat }.
//
// Also exposes /api/plans — the single plan catalog (Free + the one paid
// tier) served from src/subscription.js reading wrangler vars, so the
// pricing page and clients quote the same price/period the provider uses.
const securityHeaders = {
  'content-security-policy': "default-src 'none'; script-src 'self' https://plausible.shipsolo.io https://static.cloudflareinsights.com https://www.clarity.ms https://*.clarity.ms 'sha256-G4tXnXw7jQzlstPkjBDwNgdugRiqNbedSz4h69UxTKs='; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'self' https://plausible.shipsolo.io https://cloudflareinsights.com https://www.clarity.ms https://*.clarity.ms; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'x-frame-options': 'DENY',
  'strict-transport-security': 'max-age=31536000; includeSubDomains',
  'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()'
};

const hashedAsset = /^[0-9a-f]{8}$/;
const staticFile = /\.(css|js|mjs|woff2?|png|jpe?g|webp|gif|webm|mp4|mp3|ico|svg)$/i;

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
    // Pro signature, activation and refund-state verification for app.js.
    if (url.pathname === '/api/license/verify') {
      const response = await handleLicenseVerify(request, env);
      return withHeaders(response, response.status);
    }
    // Single plan catalog (Free + paid tier); /pricing renders from it.
    if (url.pathname === '/api/plans') {
      const response = await handlePlanCatalog(request, env);
      return withHeaders(response, response.status);
    }
    // Commercial license certificates for active Pro subscriptions.
    if (url.pathname === '/api/subscription/certificate') {
      const response = await handleCertificateIssue(request, env);
      return withHeaders(response, response.status);
    }
    // Waffo Pancake fulfillment webhook (see handleLicenseWebhook).
    if (url.pathname === '/api/license/webhook') {
      const response = await handleLicenseWebhook(request, env);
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
