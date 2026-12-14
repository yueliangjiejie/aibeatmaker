import { matchSubscriptionEvent, handleSubscriptionEvent, verifySubscriptionPayload } from './subscription.js';

// Waffo's signed order/refund contract: official waffo-com/waffo-pancake-sdk-go,
// types.go WebhookEventData. Product IDs are not guaranteed in the envelope:
// match the configured store plus merchant-owned product metadata/name.

// Itemized paid entitlements returned with every valid receipt key so the
// browser unlocks per item. Keep the ids aligned with PLAN_ENTITLEMENTS.paid
// in src/subscription.js and PRO_ENTITLEMENTS in app.js.
const PRO_ENTITLEMENTS = ['pro-kits', 'unlimited-local-saves', 'export-wav-24bit', 'commercial-license'];
const encoder = new TextEncoder();
const hex = bytes => [...new Uint8Array(bytes)].map(byte => byte.toString(16).padStart(2, '0')).join('');
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const textId = value => typeof value === 'string' && value.length > 0 && value.length <= 200;
const newId = () => hex(crypto.getRandomValues(new Uint8Array(16)));
const digest = async value => hex(await crypto.subtle.digest('SHA-256', encoder.encode(value)));
const base64url = value => btoa(value).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');

async function signatureFor(secret, payload) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, encoder.encode(payload))).slice(0, 32);
}

async function readBody(request, limit) {
  const reader = request.body?.getReader();
  if (!reader) return '';
  const chunks = []; let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) { await reader.cancel(); throw new Error('body-too-large'); }
    chunks.push(value);
  }
  const buffer = new Uint8Array(size); let offset = 0;
  for (const chunk of chunks) { buffer.set(chunk, offset); offset += chunk.length; }
  return new TextDecoder().decode(buffer);
}

export async function handleLicenseVerify(request, env) {
  if (request.method !== 'POST') return json({ valid: false, error: 'License endpoint accepts POST only.' }, 405);
  if (!env.LICENSE_SECRET || !env.LICENSE_DB) return json({ valid: false, error: 'License service is temporarily unavailable.' }, 503);
  let key, payload, encoded, signature;
  try {
    key = String(JSON.parse(await readBody(request, 8192)).key ?? '').trim();
    if (key.length > 2048 || !/^AIM1\.[A-Za-z0-9_-]+\.[0-9a-f]{32}$/.test(key)) throw new Error('key-format');
    [, encoded, signature] = key.split('.');
    payload = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(encoded.replaceAll('-', '+').replaceAll('_', '/')), char => char.charCodeAt(0))));
  } catch { return json({ valid: false, error: 'Paste the complete license key from your receipt.' }, 401); }
  const expected = await signatureFor(env.LICENSE_SECRET, encoded);
  if (!crypto.subtle.timingSafeEqual(encoder.encode(expected), encoder.encode(signature)) || !payload || payload.v !== 1 || payload.product !== 'aibeatmaker-pro' || !textId(payload.keyId) || typeof payload.iat !== 'string' || !Number.isFinite(Date.parse(payload.iat))) {
    return json({ valid: false, error: 'Key is not recognized.' }, 401);
  }
  const orderId = payload.orderId == null ? null : payload.orderId;
  if (orderId !== null && !textId(orderId)) return json({ valid: false, error: 'Invalid license order.' }, 401);
  // Subscription tokens carry no order: they check the subscription period table.
  if (payload.t === 'subscription') {
    const result = await verifySubscriptionPayload(env, payload);
    return json(result, result.valid ? 200 : (String(result.error || '').includes('temporarily') ? 503 : 401));
  }
  try {
    const now = new Date().toISOString();
    const keyHash = await digest(key);
    const statements = [];
    // Import correctly signed historical keys without replacing their secret or
    // their rights. A refund tombstone always wins over a later import/replay.
    if (orderId) statements.push(env.LICENSE_DB.prepare('INSERT OR IGNORE INTO pro_license_orders (order_id,key_id,issued_at,store_id,state) VALUES (?,?,?,?,?)').bind(orderId, payload.keyId, payload.iat, 'legacy', 'active'));
    statements.push(env.LICENSE_DB.prepare("INSERT OR IGNORE INTO pro_license_keys (key_hash,order_id,activated_at) SELECT ?,?,? WHERE NOT EXISTS (SELECT 1 FROM pro_license_orders WHERE order_id=? AND state='refunded')").bind(keyHash, orderId, now, orderId));
    if (orderId) statements.push(env.LICENSE_DB.prepare("UPDATE pro_license_orders SET activated_at=COALESCE(activated_at,?) WHERE order_id=? AND state='active'").bind(now, orderId));
    await env.LICENSE_DB.batch(statements);
    const record = await env.LICENSE_DB.prepare('SELECT k.revoked_at,o.state FROM pro_license_keys k LEFT JOIN pro_license_orders o ON o.order_id=k.order_id WHERE k.key_hash=?').bind(keyHash).first();
    if (!record || record.revoked_at || record.state === 'refunded') {
      const state = record ? 'revoked' : 'unknown';
      return json({ valid: false, state, error: 'This license is no longer active.' }, 401);
    }
    return json({ valid: true, product: payload.product, keyId: payload.keyId, issued: payload.iat, plan: 'pro', kind: 'lifetime', state: record.state ?? 'active', entitlements: PRO_ENTITLEMENTS });
  } catch {
    console.error('license-verification-storage-failed');
    return json({ valid: false, error: 'License service is temporarily unavailable. Please retry.' }, 503);
  }
}

function cents(value) {
  if (typeof value !== 'string' || !/^\d{1,9}(\.\d{1,2})?$/.test(value)) return null;
  const [whole, fraction = ''] = value.split('.');
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
}

function matchProduct(event, env) {
  if (!env.WAFFO_STORE_ID || (!env.WAFFO_PRODUCT_ID && !env.WAFFO_PRODUCT_NAME)) return false;
  const metadataId = event.data?.productMetadata?.beatmaker_product_id;
  const productMatches = metadataId != null
    ? Boolean(env.WAFFO_PRODUCT_ID && metadataId === env.WAFFO_PRODUCT_ID)
    : Boolean(env.WAFFO_PRODUCT_NAME && event.data?.productName === env.WAFFO_PRODUCT_NAME);
  return event.storeId === env.WAFFO_STORE_ID && productMatches && event.data?.currency === 'USD';
}

async function sendLicense(env, order) {
  const payload = { v: 1, product: 'aibeatmaker-pro', keyId: order.key_id, iat: order.issued_at, orderId: order.order_id };
  const encoded = base64url(JSON.stringify(payload));
  const key = `AIM1.${encoded}.${await signatureFor(env.LICENSE_SECRET, encoded)}`;
  // Stable payload/key across retries; D1 outlives Resend's 24-hour window.
  // SSRF guard: the fetch target below is a string literal, validated before
  // fetching — https-only, exact host allowlist, and a loopback/private/
  // reserved-name block in case the constant ever changes.
  const endpointUrl = new URL('https://api.resend.com/emails');
  if (endpointUrl.protocol !== 'https:'
    || endpointUrl.hostname !== 'api.resend.com'
    || /^(localhost|127\.|0\.|10\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(endpointUrl.hostname)
    || /(\.local|\.internal|\.localhost)$/.test(endpointUrl.hostname)) throw new Error('email-endpoint-blocked');
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    signal: AbortSignal.timeout(10000),
    headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json', 'Idempotency-Key': `beatmaker-license/${await digest(order.order_id)}` },
    body: JSON.stringify({
      from: 'Beatmaker <pro-keys@aibeatmaker.org>', to: [order.buyer_email], subject: 'Your Beatmaker Pro license key',
      text: `Thanks for buying Beatmaker Pro!\n\nYour license key:\n${key}\n\nCOMMERCIAL USE LICENSE\nYour Beatmaker Pro license covers all Pro kits — including rendered sample packs — in unlimited personal and commercial productions, with no attribution required. This email is your proof of license: keep it, the receipt key above is your certificate reference.\n\nOpen https://aibeatmaker.org, choose Unlock Pro and paste the complete key. Keep this email to restore Pro on another browser. Pro is verified online; saved beats stay on your device.\n\nSupport: https://aibeatmaker.org/contact/`,
    }),
  });
  if (!response.ok) throw new Error('license-email-failed');
}

export async function handleLicenseWebhook(request, env) {
  if (request.method !== 'POST') return json({ ok: false, error: 'Webhook accepts POST only.' }, 405);
  if (!env.LICENSE_SECRET || !env.WAFFO_WEBHOOK_PUBLIC_KEY || !env.LICENSE_DB) return json({ ok: false, error: 'Fulfillment is not configured yet.' }, 503);
  let raw;
  try { raw = await readBody(request, 131072); } catch { return json({ ok: false, error: 'Webhook body is too large.' }, 413); }
  const header = request.headers.get('x-waffo-signature') ?? '';
  const timestamp = header.match(/(?:^|,)\s*t=(\d+)(?:,|$)/)?.[1];
  const signature = header.match(/(?:^|,)\s*v1=([A-Za-z0-9+/=]+)(?:,|$)/)?.[1];
  const age = Date.now() - Number(timestamp);
  if (!timestamp || !signature || age > 45 * 60 * 1000 || age < -60000) return json({ ok: false, error: 'Missing or expired webhook signature.' }, 401);
  try {
    const pem = env.WAFFO_WEBHOOK_PUBLIC_KEY.replace(/-----[^-]+-----|\s/g, '');
    const publicKey = await crypto.subtle.importKey('spki', Uint8Array.from(atob(pem), char => char.charCodeAt(0)), { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    if (!await crypto.subtle.verify('RSASSA-PKCS1-v1_5', publicKey, Uint8Array.from(atob(signature), char => char.charCodeAt(0)), encoder.encode(`${timestamp}.${raw}`))) throw new Error('signature');
  } catch { return json({ ok: false, error: 'Signature verification failed.' }, 401); }
  let event;
  try { event = JSON.parse(raw); } catch { return json({ ok: false, error: 'Malformed event body.' }, 400); }
  if (!event || typeof event !== 'object' || Array.isArray(event)) return json({ ok: false, error: 'Malformed event body.' }, 400);
  // Waffo test-mode checkouts fulfill through the same signed pipeline so
  // the owner can run a real end-to-end test purchase (order in D1, receipt
  // key email, online activation); they are tagged checkout_mode='test' so
  // they never read as revenue. Other modes stay skipped.
  if (event.mode !== 'prod' && event.mode !== 'test') return json({ ok: true, skipped: 'unhandled-mode' });
  if (!['order.completed', 'refund.succeeded'].includes(event.eventType)) {
    // Subscription lifecycle events ride the same signed webhook; names are
    // configured in subscription.js (placeholders pending ShipSite task T2).
    const subscriptionAction = matchSubscriptionEvent(event);
    if (subscriptionAction) return handleSubscriptionEvent(event, env, subscriptionAction);
    return json({ ok: true, skipped: 'unhandled-event' });
  }
  const data = event.data;
  if (!textId(event.eventId) || !textId(event.storeId) || !textId(data?.orderId)) return json({ ok: false, error: 'Event is missing its order, store or event ID.' }, 400);
  try {
    const db = env.LICENSE_DB;
    const existing = await db.prepare('SELECT * FROM pro_license_orders WHERE order_id=?').bind(data.orderId).first();
    const knownRefund = event.eventType === 'refund.succeeded' && existing && (existing.store_id === event.storeId || existing.store_id === 'legacy');
    if (!knownRefund && !matchProduct(event, env)) return json({ ok: false, error: 'Order does not match the configured Pro product and store.' }, 503);
    const eventKey = `${event.eventType}/${event.eventId}`;
    const recorded = await db.prepare('SELECT order_id FROM pro_license_events WHERE event_key=?').bind(eventKey).first();
    if (recorded && recorded.order_id !== data.orderId) return json({ ok: false, error: 'Event identity conflicts with a different order.' }, 409);
    const now = new Date().toISOString();
    // The NOT NULL constraint makes a reused event ID for another order roll
    // back the entire batch, including concurrent deliveries.
    const eventStatement = db.prepare('INSERT INTO pro_license_events (event_key,order_id,received_at) VALUES (?,?,?) ON CONFLICT(event_key) DO UPDATE SET order_id=CASE WHEN pro_license_events.order_id=excluded.order_id THEN pro_license_events.order_id ELSE NULL END').bind(eventKey, data.orderId, now);
    if (event.eventType === 'refund.succeeded') {
      if (data.refundStatus != null && data.refundStatus !== 'succeeded') return json({ ok: false, error: 'Refund is not successful.' }, 400);
      const refundStatements = [
        eventStatement,
        db.prepare("INSERT INTO pro_license_orders (order_id,key_id,issued_at,store_id,product_name,state) VALUES (?,?,?,?,?,'refunded') ON CONFLICT(order_id) DO UPDATE SET state='refunded',delivery_token=NULL").bind(data.orderId, newId(), now, event.storeId, data.productName ?? null),
        db.prepare('UPDATE pro_license_keys SET revoked_at=COALESCE(revoked_at,?) WHERE order_id=?').bind(now, data.orderId),
      ];
      if (event.mode === 'test') refundStatements.push(db.prepare("UPDATE pro_license_orders SET checkout_mode='test' WHERE order_id=?").bind(data.orderId));
      await db.batch(refundStatements);
      return json({ ok: true, revoked: true });
    }
    const subtotal = cents(data.listPrice?.subtotal ?? data.subtotal);
    const charged = cents(data.chargedAmount ?? data.amount);
    const allowed = String(env.WAFFO_ALLOWED_SUBTOTALS ?? '').split(',').map(value => cents(value.trim())).filter(value => value !== null);
    if (subtotal === null || !allowed.includes(subtotal) || charged === null || charged <= 0 || (data.orderStatus != null && data.orderStatus !== 'completed') || (data.paymentStatus != null && data.paymentStatus !== 'succeeded')) return json({ ok: false, error: 'Order payment or price version does not match Pro.' }, 400);
    const email = typeof data.buyerEmail === 'string' ? data.buyerEmail.trim().toLowerCase() : '';
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ ok: false, error: 'Order is missing a usable buyer email.' }, 400);
    if (!env.RESEND_API_KEY) return json({ ok: false, error: 'License email delivery is not configured.' }, 503);
    if (existing && existing.store_id !== 'legacy' && (existing.store_id !== event.storeId || (existing.buyer_email && existing.buyer_email !== email))) return json({ ok: false, error: 'Order identity changed.' }, 409);
    const purchaseStatements = [
      eventStatement,
      db.prepare("INSERT OR IGNORE INTO pro_license_orders (order_id,key_id,issued_at,store_id,product_name,buyer_email,currency,subtotal_cents,charged_cents,state) VALUES (?,?,?,?,?,?,?,?,?,'active')").bind(data.orderId, newId(), now, event.storeId, data.productName ?? null, email, data.currency, subtotal, charged),
      db.prepare("UPDATE pro_license_orders SET store_id=?,product_name=?,buyer_email=?,currency=?,subtotal_cents=?,charged_cents=? WHERE order_id=? AND store_id='legacy'").bind(event.storeId, data.productName ?? null, email, data.currency, subtotal, charged, data.orderId),
    ];
    if (event.mode === 'test') purchaseStatements.push(db.prepare("UPDATE pro_license_orders SET checkout_mode='test' WHERE order_id=?").bind(data.orderId));
    await db.batch(purchaseStatements);
    const order = await db.prepare('SELECT * FROM pro_license_orders WHERE order_id=?').bind(data.orderId).first();
    if (order.state === 'refunded') return json({ ok: true, skipped: 'refunded-order' });
    if (order.delivered_at) return json({ ok: true, deduplicated: true });
    const token = newId();
    const claimed = await db.prepare("UPDATE pro_license_orders SET delivery_token=?,delivery_started_at=? WHERE order_id=? AND state='active' AND delivered_at IS NULL AND (delivery_token IS NULL OR delivery_started_at<?)").bind(token, Date.now(), data.orderId, Date.now() - 300000).run();
    if (!claimed.meta.changes) return json({ ok: false, error: 'Delivery is in progress. Retry this event.' }, 503);
    try {
      await sendLicense(env, order);
      await db.prepare("UPDATE pro_license_orders SET delivered_at=?,delivery_token=NULL WHERE order_id=? AND delivery_token=? AND state='active'").bind(now, data.orderId, token).run();
    } catch {
      await db.prepare('UPDATE pro_license_orders SET delivery_token=NULL WHERE order_id=? AND delivery_token=?').bind(data.orderId, token).run();
      return json({ ok: false, error: 'Key delivery failed. Retry this event.' }, 503);
    }
    return json({ ok: true });
  } catch {
    console.error('license-fulfillment-storage-failed');
    return json({ ok: false, error: 'Fulfillment is temporarily unavailable. Retry this event.' }, 503);
  }
}
