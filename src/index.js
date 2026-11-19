// Static asset passthrough with baseline security headers.
// CSP allows only own-origin assets, the self-hosted Plausible script/beacon,
// the Cloudflare Web Analytics beacon (injected by the zone in production),
// and Google Fonts; everything else (frames, forms, plugins) is denied.
const securityHeaders = {
  'content-security-policy': "default-src 'none'; script-src 'self' https://plausible.shipsolo.io https://static.cloudflareinsights.com; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self' https://plausible.shipsolo.io https://cloudflareinsights.com; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'x-frame-options': 'DENY',
  'strict-transport-security': 'max-age=31536000',
  'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()'
};

export default {
  async fetch(request, env) {
    // Merge the plain-http duplicates Search Console discovered into the https origin.
    const url = new URL(request.url);
    if (url.protocol === 'http:') {
      url.protocol = 'https:';
      return Response.redirect(url.href, 301);
    }
    const response = await env.ASSETS.fetch(request);
    const headers = new Headers(response.headers);
    for (const [name, value] of Object.entries(securityHeaders)) headers.set(name, value);
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  }
};
