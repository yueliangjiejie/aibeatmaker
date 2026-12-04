// Static asset passthrough with baseline security headers.
// CSP allows own-origin assets, the self-hosted Plausible script/beacon,
// the official Microsoft Clarity bootstrap (one inline-script hash) and the
// clarity.ms tag it loads, and the Cloudflare Web Analytics beacon (injected
// by the zone in production). Fonts are self-hosted. Everything else
// (frames, forms, plugins) is denied.
//
// Also exposes /api/license/verify — a stateless license check for Beatmaker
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
const staticFile = /\.(css|js|mjs|woff2?|png|ico|svg)$/i;

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function jsonResponse(object, init = {}) {
  const headers = new Headers(init.headers);
  headers.set('content-type', 'application/json; charset=utf-8');
  headers.set('cache-control', 'no-store');
  return new Response(JSON.stringify(object), { ...init, headers });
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

const base64UrlEncode = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');

function pemToBytes(pem) {
  const body = pem.replaceAll('-----BEGIN PUBLIC KEY-----', '').replaceAll('-----END PUBLIC KEY-----', '').replaceAll(/\s+/g, '');
  return Uint8Array.from(atob(body), char => char.charCodeAt(0));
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

const watchaBaseUrl = 'https://pay.watcha.cn';
const accountCookieName = 'aibeatmaker_session';
const accountSessionSeconds = 60 * 60 * 24 * 30;

function sameOriginPost(request) {
  return request.headers.get('origin') === new URL(request.url).origin;
}

async function sha256Hex(value) {
  return hexOf(await crypto.subtle.digest('SHA-256', encoder.encode(value)));
}

async function hmacBase64Url(secret, value) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return base64UrlEncode(await crypto.subtle.sign('HMAC', key, encoder.encode(value)));
}

function requestJson(request) {
  return request.json().catch(() => null);
}

function safeWatchaPurchaseUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' || url.protocol === 'http:') return url.href;
    if (url.protocol === 'alipays:' && url.hostname === 'platformapi' && url.pathname === '/startapp') return url.href;
  } catch { /* Invalid or unsupported link */ }
  return null;
}

async function handleAccountSession(request, env) {
  if (request.method !== 'GET') return jsonResponse({ error: 'Method not allowed.' }, { status: 405, headers: { allow: 'GET' } });
  if (!env?.AUTH_DB) return jsonResponse({ error: 'Account service is not configured.' }, { status: 503 });
  const cookie = request.headers.get('cookie') ?? '';
  const session = cookie.split(';').map(value => value.trim()).find(value => value.startsWith(`${accountCookieName}=`))?.slice(accountCookieName.length + 1);
  if (!session) return jsonResponse({ authenticated: false });
  const now = Math.floor(Date.now() / 1000);
  await env.AUTH_DB.prepare('DELETE FROM account_sessions WHERE expires_at <= ?').bind(now).run();
  const tokenHash = await sha256Hex(session);
  const user = await env.AUTH_DB.prepare('SELECT user_id FROM account_sessions WHERE token_hash = ? AND expires_at > ?').bind(tokenHash, now).first();
  return jsonResponse({ authenticated: Boolean(user) });
}

async function handleAccountLogout(request, env) {
  if (request.method !== 'POST') return jsonResponse({ error: 'Method not allowed.' }, { status: 405 });
  if (!sameOriginPost(request)) return jsonResponse({ error: 'Request origin is not allowed.' }, { status: 403 });
  if (!env?.AUTH_DB) return jsonResponse({ error: 'Account service is not configured.' }, { status: 503 });
  const session = (request.headers.get('cookie') ?? '').split(';').map(value => value.trim()).find(value => value.startsWith(`${accountCookieName}=`))?.slice(accountCookieName.length + 1);
  if (session) await env.AUTH_DB.prepare('DELETE FROM account_sessions WHERE token_hash = ?').bind(await sha256Hex(session)).run();
  return jsonResponse({ authenticated: false }, { headers: { 'set-cookie': `${accountCookieName}=; Path=/; Max-Age=0; Secure; HttpOnly; SameSite=Lax` } });
}

async function handleAccountRequestCode(request, env) {
  if (request.method !== 'POST') return jsonResponse({ error: 'Method not allowed.' }, { status: 405, headers: { allow: 'POST' } });
  if (!sameOriginPost(request)) return jsonResponse({ error: 'Request origin is not allowed.' }, { status: 403 });
  if (!env?.AUTH_DB || !env?.AUTH_SECRET) return jsonResponse({ error: 'Account service is not configured.' }, { status: 503 });
  const body = await requestJson(request);
  const email = String(body?.email ?? '').trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return jsonResponse({ error: 'Enter a valid email address.' }, { status: 400 });
  const now = Math.floor(Date.now() / 1000);
  await env.AUTH_DB.prepare('DELETE FROM account_email_codes WHERE window_started_at <= ?').bind(now - 86400).run();
  await env.AUTH_DB.prepare('DELETE FROM account_sessions WHERE expires_at <= ?').bind(now).run();
  const prior = await env.AUTH_DB.prepare('SELECT last_sent_at, window_started_at, sent_count FROM account_email_codes WHERE email = ?').bind(email).first();
  if (prior && now - prior.last_sent_at < 60) return jsonResponse({ error: 'Wait a minute before requesting another code.' }, { status: 429 });
  if (prior && now - prior.window_started_at < 86400 && prior.sent_count >= 5) return jsonResponse({ error: 'Daily email code limit reached. Try again tomorrow.' }, { status: 429 });

  const digits = new Uint32Array(1);
  crypto.getRandomValues(digits);
  const code = String(digits[0] % 1_000_000).padStart(6, '0');
  const codeHash = await hmacBase64Url(env.AUTH_SECRET, `${email}:${code}`);
  const windowStartedAt = !prior || now - prior.window_started_at >= 86400 ? now : prior.window_started_at;
  const sentCount = windowStartedAt === now ? 1 : prior.sent_count + 1;
  const reserved = await env.AUTH_DB.prepare(`INSERT INTO account_email_codes (email, code_hash, expires_at, last_sent_at, window_started_at, sent_count, attempts)
    VALUES (?, ?, ?, ?, ?, ?, 0)
    ON CONFLICT(email) DO UPDATE SET code_hash = excluded.code_hash, expires_at = excluded.expires_at, last_sent_at = excluded.last_sent_at, window_started_at = excluded.window_started_at, sent_count = account_email_codes.sent_count + 1, attempts = 0
    WHERE account_email_codes.last_sent_at <= ? AND account_email_codes.sent_count < 5`)
    .bind(email, codeHash, now + 600, now, windowStartedAt, sentCount, now - 60).run();
  if (!reserved.meta?.changes) return jsonResponse({ error: 'Sign-in code limit reached. Please try again later.' }, { status: 429 });
  try {
    await sendLicenseEmail(env, email, 'Your Beatmaker sign-in code', `Your sign-in code is ${code}. It expires in 10 minutes. If you did not request it, you can ignore this email.`, `<p>Your Beatmaker sign-in code is:</p><p style="font:700 24px monospace">${code}</p><p>It expires in 10 minutes. If you did not request it, you can ignore this email.</p>`);
  } catch {
    await env.AUTH_DB.prepare('UPDATE account_email_codes SET code_hash = ?, expires_at = 0 WHERE email = ? AND code_hash = ?').bind('', email, codeHash).run();
    return jsonResponse({ error: 'Could not send the sign-in email. Please try again later.' }, { status: 503 });
  }
  return jsonResponse({ sent: true });
}

async function handleAccountVerifyCode(request, env) {
  if (request.method !== 'POST') return jsonResponse({ error: 'Method not allowed.' }, { status: 405, headers: { allow: 'POST' } });
  if (!sameOriginPost(request)) return jsonResponse({ error: 'Request origin is not allowed.' }, { status: 403 });
  if (!env?.AUTH_DB || !env?.AUTH_SECRET) return jsonResponse({ error: 'Account service is not configured.' }, { status: 503 });
  const body = await requestJson(request);
  const email = String(body?.email ?? '').trim().toLowerCase();
  const code = String(body?.code ?? '').trim();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^\d{6}$/.test(code)) return jsonResponse({ error: 'Check the email address and six-digit code.' }, { status: 400 });
  const now = Math.floor(Date.now() / 1000);
  await env.AUTH_DB.prepare('DELETE FROM account_sessions WHERE expires_at <= ?').bind(now).run();
  const record = await env.AUTH_DB.prepare('SELECT code_hash, expires_at, attempts FROM account_email_codes WHERE email = ?').bind(email).first();
  const suppliedHash = await hmacBase64Url(env.AUTH_SECRET, `${email}:${code}`);
  if (!record || record.expires_at <= now || record.attempts >= 5 || record.code_hash !== suppliedHash) {
    if (record && record.expires_at > now && record.attempts < 5) await env.AUTH_DB.prepare('UPDATE account_email_codes SET attempts = attempts + 1 WHERE email = ?').bind(email).run();
    return jsonResponse({ error: 'The code is invalid or expired. Request a new one if needed.' }, { status: 401 });
  }
  const consumed = await env.AUTH_DB.prepare("UPDATE account_email_codes SET code_hash = '', expires_at = 0 WHERE email = ? AND code_hash = ? AND expires_at > ? AND attempts < 5")
    .bind(email, suppliedHash, now).run();
  if (!consumed.meta?.changes) return jsonResponse({ error: 'The code is invalid or expired. Request a new one if needed.' }, { status: 401 });
  await env.AUTH_DB.prepare('INSERT OR IGNORE INTO accounts (user_id, email, created_at) VALUES (?, ?, ?)').bind(crypto.randomUUID(), email, now).run();
  const user = await env.AUTH_DB.prepare('SELECT user_id FROM accounts WHERE email = ?').bind(email).first();
  if (!user) return jsonResponse({ error: 'Account could not be restored. Please retry.' }, { status: 503 });
  const session = base64UrlEncode(crypto.getRandomValues(new Uint8Array(32)));
  const tokenHash = await sha256Hex(session);
  await env.AUTH_DB.prepare('INSERT INTO account_sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)')
    .bind(tokenHash, user.user_id, now + accountSessionSeconds, now).run();
  const response = jsonResponse({ authenticated: true });
  response.headers.append('set-cookie', `${accountCookieName}=${session}; Path=/; Max-Age=${accountSessionSeconds}; Secure; HttpOnly; SameSite=Lax`);
  return response;
}

async function handleWatchaAccess(request, env) {
  if (request.method !== 'POST') return jsonResponse({ error: 'Method not allowed.' }, { status: 405, headers: { allow: 'POST' } });
  if (!sameOriginPost(request)) return jsonResponse({ error: 'Request origin is not allowed.' }, { status: 403 });
  if (!env?.AUTH_DB || !env?.WATCHA_API_KEY || !env?.WATCHA_ENTITLEMENT_ID) return jsonResponse({ error: 'Payment access is not configured.' }, { status: 503 });
  const cookie = request.headers.get('cookie') ?? '';
  const session = cookie.split(';').map(value => value.trim()).find(value => value.startsWith(`${accountCookieName}=`))?.slice(accountCookieName.length + 1);
  if (!session) return jsonResponse({ error: 'Sign in with your email first.' }, { status: 401 });
  const now = Math.floor(Date.now() / 1000);
  await env.AUTH_DB.prepare('DELETE FROM account_sessions WHERE expires_at <= ?').bind(now).run();
  const tokenHash = await sha256Hex(session);
  const account = await env.AUTH_DB.prepare('SELECT user_id FROM account_sessions WHERE token_hash = ? AND expires_at > ?').bind(tokenHash, now).first();
  if (!account) return jsonResponse({ error: 'Your session expired. Sign in again.' }, { status: 401 });

  let upstream;
  try {
    upstream = await fetch(`${watchaBaseUrl}/v1/entitlements/access`, {
      method: 'POST',
      headers: { authorization: `Bearer ${env.WATCHA_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({ entitlement_id: env.WATCHA_ENTITLEMENT_ID, user_id: account.user_id })
    });
  } catch {
    return jsonResponse({ error: 'Payment service is temporarily unavailable.' }, { status: 502 });
  }
  if (!upstream.ok) return jsonResponse({ error: 'Payment access could not be checked.' }, { status: upstream.status === 429 ? 503 : 502 });

  let result;
  try { result = await upstream.json(); } catch { return jsonResponse({ error: 'Payment service returned an invalid response.' }, { status: 502 }); }
  const access = result?.access;
  const entitlementType = result?.entitlement?.type;
  if (!['granted', 'purchase_required'].includes(access) || entitlementType !== 'permanent') {
    return jsonResponse({ error: 'Payment access could not be confirmed.' }, { status: 502 });
  }
  const purchaseUrl = result.purchase?.url ? safeWatchaPurchaseUrl(result.purchase.url) : null;
  if (result.purchase?.url && !purchaseUrl) return jsonResponse({ error: 'Payment service returned an unsupported purchase link.' }, { status: 502 });
  const qrCodeUrl = result.purchase?.qr_code_url ? safeWatchaPurchaseUrl(result.purchase.qr_code_url) : null;
  return jsonResponse({
    access,
    entitlement_type: entitlementType,
    ...(purchaseUrl ? { purchase: { url: purchaseUrl, ...(qrCodeUrl ? { qr_code_url: qrCodeUrl } : {}) } } : {})
  });
}

// Waffo Pancake webhook → Beatmaker Pro fulfillment.
// Waffo POSTs `order.completed` with X-Waffo-Signature: `t=<ms>,v1=<base64>`,
// an RSA-SHA256 signature over `${t}.${rawBody}` made with the platform key
// pair for the event's environment. WAFFO_WEBHOOK_PUBLIC_KEY holds the public
// key copied from the Waffo dashboard (Settings → Webhooks). On a verified
// prod event we issue a stateless key (same format the verify endpoint checks)
// and email it to data.buyerEmail through the send_email binding. Dedup on
// (eventType, eventId) is best-effort via the Cache API: retries after a
// successful delivery get a fresh 2xx without a duplicate key.
// Deliver a transactional email. Resend (RESEND_API_KEY) reaches any
// recipient — the Workers-plan send_email binding on a free account is
// restricted to verified destination addresses, so buyers' mailboxes need it.
async function sendLicenseEmail(env, to, subject, text, html) {
  if (env?.RESEND_API_KEY) {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from: 'Beatmaker <pro-keys@aibeatmaker.org>', to: [to], subject, text, html })
    });
    if (!response.ok) throw new Error(`Resend send failed (${response.status}): ${(await response.text()).slice(0, 200)}`);
    return 'resend';
  }
  await env.EMAIL.send({ to, from: 'pro-keys@aibeatmaker.org', subject, text, html });
  return 'binding';
}

async function handleLicenseWebhook(request, env) {
  if (request.method !== 'POST') return jsonResponse({ ok: false, error: 'Webhook accepts POST only.' }, { status: 405 });
  if (!env?.LICENSE_SECRET || !env?.WAFFO_WEBHOOK_PUBLIC_KEY) return jsonResponse({ ok: false, error: 'Fulfillment is not configured yet.' }, { status: 501 });
  const raw = await request.text();
  const header = request.headers.get('x-waffo-signature') ?? '';
  const timestamp = header.match(/t=(\d+)/)?.[1];
  const signature = header.match(/v1=([A-Za-z0-9+/=]+)/)?.[1];
  if (!timestamp || !signature) return jsonResponse({ ok: false, error: 'Missing X-Waffo-Signature.' }, { status: 401 });
  if (Math.abs(Date.now() - Number(timestamp)) > 45 * 60 * 1000) return jsonResponse({ ok: false, error: 'Signature timestamp outside tolerance.' }, { status: 401 });
  let verified = false;
  try {
    const publicKey = await crypto.subtle.importKey('spki', pemToBytes(env.WAFFO_WEBHOOK_PUBLIC_KEY), { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    verified = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', publicKey, Uint8Array.from(atob(signature), char => char.charCodeAt(0)), encoder.encode(`${timestamp}.${raw}`));
  } catch {
    return jsonResponse({ ok: false, error: 'Signature verification failed.' }, { status: 401 });
  }
  if (!verified) return jsonResponse({ ok: false, error: 'Signature verification failed.' }, { status: 401 });
  let event;
  try { event = JSON.parse(raw); } catch { return jsonResponse({ ok: false, error: 'Malformed event body.' }, { status: 400 }); }
  if (event.eventType !== 'order.completed') return jsonResponse({ ok: true, skipped: event.eventType ?? 'unknown' });
  // Test-mode events pass the signature check but never fulfill; returning 2xx
  // lets the dashboard's "Send Test Event" report success during wiring.
  if (event.mode !== 'prod') return jsonResponse({ ok: true, skipped: 'test-mode' });
  const buyerEmail = String(event.data?.buyerEmail ?? '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyerEmail)) return jsonResponse({ ok: false, error: 'Event is missing a usable buyer email.' }, { status: 400 });
  const dedupe = new Request(`https://webhook-dedupe.aibeatmaker.internal/${event.eventType}/${event.eventId}`);
  if (await caches.default.match(dedupe)) return jsonResponse({ ok: true, deduplicated: true });
  const payload = { v: 1, product: 'aibeatmaker-pro', keyId: hexOf(crypto.getRandomValues(new Uint8Array(4))), iat: new Date().toISOString(), orderId: event.data?.orderId ?? null };
  const payloadB64 = base64UrlEncode(encoder.encode(JSON.stringify(payload)));
  const licenseKey = `AIM1.${payloadB64}.${(await hmacHex(env.LICENSE_SECRET, payloadB64)).slice(0, 32)}`;
  const subject = 'Your Beatmaker Pro license key';
  const text = [
    'Thanks for buying Beatmaker Pro!', '',
    'Your lifetime license key:', licenseKey, '',
    'To unlock Pro:', '1. Open https://aibeatmaker.org and scroll to the studio.', '2. Click "Unlock Pro" in the toolbar above the grid.', '3. Paste the key above and press Verify.', '',
    'The key works in any browser and on any device — no account needed.', 'Questions or a bad key? Contact us at https://aibeatmaker.org/contact/',
  ].join('\n');
  const html = `<p>Thanks for buying Beatmaker Pro!</p><p>Your lifetime license key:</p><p style="font-family:monospace;font-size:15px;background:#f2f2f2;padding:10px;border-radius:6px">${licenseKey}</p><p>To unlock Pro: open <a href="https://aibeatmaker.org">aibeatmaker.org</a>, click <strong>Unlock&nbsp;Pro</strong> in the studio toolbar, paste the key, and press Verify.</p><p style="color:#555">The key works in any browser and on any device — no account needed. Questions? <a href="https://aibeatmaker.org/contact/">Contact us</a>.</p>`;
  try {
    await sendLicenseEmail(env, buyerEmail, subject, text, html);
  } catch (error) {
    console.error('license email failed', buyerEmail, error?.code ?? error?.message ?? error);
    return jsonResponse({ ok: false, error: 'Key delivery failed; Waffo will retry.' }, { status: 500 });
  }
  await caches.default.put(dedupe, new Response('fulfilled', { headers: { 'cache-control': 'public, max-age=604800' } }));
  return jsonResponse({ ok: true, keyId: payload.keyId });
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
// Watcha permanent Pro entitlement lookup for the signed-in account.
    if (url.pathname === '/api/watcha/access') {
      const response = await handleWatchaAccess(request, env);
      return withHeaders(response, response.status);
    }
    if (url.pathname === '/api/account/session') {
      const response = await handleAccountSession(request, env);
      return withHeaders(response, response.status);
    }
    if (url.pathname === '/api/account/logout') {
      const response = await handleAccountLogout(request, env);
      return withHeaders(response, response.status);
    }
    if (url.pathname === '/api/account/request-code') {
      const response = await handleAccountRequestCode(request, env);
      return withHeaders(response, response.status);
    }
    if (url.pathname === '/api/account/verify-code') {
      const response = await handleAccountVerifyCode(request, env);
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
