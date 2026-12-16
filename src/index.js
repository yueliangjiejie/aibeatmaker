import { handleLicenseVerify, handleLicenseWebhook } from './license.js';
import { handleCertificateIssue } from './subscription.js';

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

// Selling-funnel checkout-started mark for the Waffo buy buttons on /pricing/
// — the same step the studio's unlock dialog records in app.js. Served by the
// Worker as a same-origin script (the page allows script-src 'self' only, no
// inline script) and injected into the pricing page's HTML at request time by
// injectPricingCheckout: the built page must not reference an asset no build
// step produces, because the SEO build gate (validate-seo.mjs) runs on the
// dist tree and fails the Workers Build on such a reference. The mark is
// anonymous: it carries only the step name, plan id and provider — no
// personal data and no per-visitor id — and is delivered with
// navigator.sendBeacon (fetch keepalive fallback) before the checkout opens.
const pricingCheckoutScript = `// Checkout-started selling-funnel mark for the Waffo buy buttons on /pricing/.
// Anonymous first-party step event, mirroring the studio marks in app.js: it
// carries only the step name, plan id and provider — no personal data and no
// per-visitor id. Fired synchronously in the click handler and sent to the
// site's cookie-free Plausible collector with navigator.sendBeacon (fetch
// keepalive fallback) so the step is counted before the checkout tab opens.
(function () {
  var PLAN_ID = 'PROD_5wIUaT3uSFPgAfwi9f5jnb'; // the Waffo product in the buy links (pricing/index.html)
  var COLLECTOR = 'https://plausible.shipsolo.io/api/event';
  window.__marks = window.__marks || [];
  function checkoutStarted() {
    window.__marks.push({ mark: 'checkout_started', plan_id: PLAN_ID, provider: 'waffo' });
    var payload = JSON.stringify({
      name: 'checkout_started',
      domain: 'aibeatmaker.org',
      url: location.href,
      props: JSON.stringify({ plan_id: PLAN_ID, provider: 'waffo' })
    });
    try {
      if (navigator.sendBeacon) {
        navigator.sendBeacon(COLLECTOR, payload);
      } else {
        fetch(COLLECTOR, { method: 'POST', headers: { 'content-type': 'text/plain' }, body: payload, keepalive: true }).catch(function () {});
      }
    } catch { /* best effort: the checkout itself is unaffected */ }
  }
  document.querySelectorAll('[data-checkout]').forEach(function (link) {
    link.addEventListener('click', checkoutStarted);
  });
})();`;

function withHeaders(response, status, immutable = false) {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(securityHeaders)) headers.set(name, value);
  if (immutable) headers.set('cache-control', 'public, max-age=31536000, immutable');
  return new Response(response.body, { status, statusText: response.statusText, headers });
}

// Adds the pricing page's checkout-started script tag (see pricingCheckoutScript)
// at request time instead of shipping the reference in the built HTML: the SEO
// build gate walks the dist tree, and a page that references an asset no build
// step emits fails the Workers Build. Only the pricing HTML document is
// rewritten; the body falls through unchanged (minus stale length/validator
// headers) if its markup ever loses the </head> anchor.
async function injectPricingCheckout(response) {
  const html = await response.text();
  const headers = new Headers(response.headers);
  headers.delete('content-length');
  headers.delete('etag');
  const body = html.includes('</head>')
    ? html.replace('</head>', '  <script src="/pricing-checkout.js" defer></script>\n</head>')
    : html;
  return new Response(body, { status: response.status, statusText: response.statusText, headers });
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
    // Commercial license certificates for active Creator subscriptions.
    if (url.pathname === '/api/subscription/certificate') {
      const response = await handleCertificateIssue(request, env);
      return withHeaders(response, response.status);
    }
    // Waffo Pancake fulfillment webhook (see handleLicenseWebhook).
    if (url.pathname === '/api/license/webhook') {
      const response = await handleLicenseWebhook(request, env);
      return withHeaders(response, response.status);
    }
    // Checkout-started beacon script for /pricing/ (see pricingCheckoutScript).
    if (url.pathname === '/pricing-checkout.js') {
      return withHeaders(new Response(pricingCheckoutScript, { headers: { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'public, max-age=3600' } }), 200);
    }
    let response = await env.ASSETS.fetch(request);
    // The pricing page gets its checkout-started script tag at request time
    // (see injectPricingCheckout) so the built dist copy carries no reference
    // to an asset the build does not produce.
    if (
      (url.pathname === '/pricing/' || url.pathname === '/pricing' || url.pathname === '/pricing/index.html') &&
      response.status === 200 &&
      (response.headers.get('content-type') || '').includes('text/html')
    ) {
      response = await injectPricingCheckout(response);
    }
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
