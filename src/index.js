// Static asset passthrough with baseline security headers.
// CSP allows only own-origin assets, the self-hosted Plausible script/beacon,
// and the Cloudflare Web Analytics beacon (injected by the zone in production);
// fonts are self-hosted, so no third-party origins are needed. Everything else
// (frames, forms, plugins) is denied.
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

function withHeaders(response, status, immutable = false) {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(securityHeaders)) headers.set(name, value);
  if (immutable) headers.set('cache-control', 'public, max-age=31536000, immutable');
  return new Response(response.body, { status, statusText: response.statusText, headers });
}
