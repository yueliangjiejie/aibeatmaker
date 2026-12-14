// Plan catalog + subscription lifecycle.
//
// planCatalog()/handlePlanCatalog() below are the single source of truth
// for what the site sells: Free + ONE paid tier bound to the configured
// Waffo one-time product (anchor USD 19.00; the merchant's 50% new-user
// coupon checks out at 9.50, historical 2.99 subtotals stay accepted).
// Every value is read from wrangler vars first, so /api/plans, the vars
// and the provider product cannot quote three different prices; the
// fallbacks match wrangler.jsonc for local/test environments.
//
// The monthly-subscription machinery further down stays for a possible
// future tier: it is NOT part of the catalog and stays skipped until
// ShipSite task T2 confirms the Waffo subscription event names and
// WAFFO_SUB_STORE_ID is configured.
//
// It shares the webhook trust path with license.js (RSA signature is
// verified there before an event reaches this module) and the same
// fails-closed style: an unconfigured or unrecognized subscription event
// is skipped, a subscriber past their period fails verification.
//
// EVENT NAMES ARE PLACEHOLDERS pending ShipSite task T2 (the authoritative
// Waffo subscription lifecycle eventType strings). Match here is additive:
// until T2 confirms names and the subscription product env vars are set,
// real subscription events are skipped exactly like any unknown event.
export const SUBSCRIPTION_EVENTS = {
  started: ['subscription.started', 'subscription_created'],
  renewed: ['subscription.renewed', 'invoice.paid', 'payment.succeeded'],
  canceled: ['subscription.canceled', 'subscription.cancelled'],
  paymentFailed: ['invoice.payment_failed', 'subscription.payment_failed']
};
const CERTIFICATES_PER_MONTH = 30;

// Itemized entitlements per tier. Keep ids stable: the pricing page and
// clients read them, and Pro gating keys off the same items.
const PLAN_ENTITLEMENTS = {
  free: [
    { id: 'full-studio', label: 'Full studio: 8 voices, 15 templates, 32 steps, swing, per-track mixing' },
    { id: 'export-midi', label: 'MIDI export' },
    { id: 'export-wav-16bit', label: '16-bit WAV export' },
    { id: 'local-saves', label: '30 local browser saves' },
    { id: 'no-login', label: 'No account or login required' }
  ],
  paid: [
    { id: 'pro-kits', label: 'Premium kits unlocked (808 Deluxe and Tape)' },
    { id: 'unlimited-local-saves', label: 'Unlimited local saves, within browser capacity' },
    { id: 'export-wav-24bit', label: '24-bit WAV export' },
    { id: 'commercial-license', label: 'Commercial-use license, no attribution required' }
  ]
};

function planCents(value) {
  if (typeof value !== 'string' || !/^\d{1,5}(\.\d{1,2})?$/.test(value)) return null;
  const [whole, fraction = ''] = value.split('.');
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
}

// The one plan catalog. Values come from wrangler vars when set so the
// endpoint, the vars and the provider product stay one price story.
export function planCatalog(env = {}) {
  const currency = env.PLAN_PAID_CURRENCY ?? 'USD';
  const period = env.PLAN_PAID_PERIOD ?? 'one-time';
  const amount = planCents(env.PLAN_PAID_PRICE) ?? 1900;
  const acceptedSubtotals = String(env.WAFFO_ALLOWED_SUBTOTALS ?? '').split(',').map(value => value.trim()).filter(value => value.length > 0);
  return {
    free: {
      id: 'free',
      name: env.PLAN_FREE_NAME ?? 'Free',
      price: { amount: 0, currency, formatted: '$0.00' },
      period: null,
      recurring: false,
      requiresAccount: false,
      entitlements: PLAN_ENTITLEMENTS.free
    },
    paid: {
      id: 'pro',
      name: env.PLAN_PAID_NAME ?? 'Beatmaker Pro',
      price: { amount, currency, formatted: `${(amount / 100).toFixed(2)}` },
      period,
      recurring: period !== 'one-time',
      requiresAccount: false,
      entitlements: PLAN_ENTITLEMENTS.paid,
      refundBehavior: 'Any successful refund automatically revokes the license key.',
      payment: {
        provider: 'waffo',
        storeId: env.WAFFO_STORE_ID ?? null,
        productId: env.WAFFO_PRODUCT_ID ?? null,
        productName: env.WAFFO_PRODUCT_NAME ?? null,
        acceptedSubtotals
      }
    }
  };
}

export async function handlePlanCatalog(request, env) {
  if (request.method !== 'GET') return json({ ok: false, error: 'Plan catalog accepts GET only.' }, 405);
  return json(planCatalog(env));
}

const encoder = new TextEncoder();
const hex = bytes => [...new Uint8Array(bytes)].map(byte => byte.toString(16).padStart(2, '0')).join('');
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const textId = value => typeof value === 'string' && value.length > 0 && value.length <= 200;
const base64url = value => btoa(value).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');

async function signatureFor(secret, payload) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256', }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, encoder.encode(payload))).slice(0, 32);
}

export function matchSubscriptionEvent(event) {
  const type = event?.eventType;
  if (typeof type !== 'string') return null;
  for (const [action, names] of Object.entries(SUBSCRIPTION_EVENTS)) {
    if (names.includes(type)) return action;
  }
  return null;
}

function matchSubscriptionStore(event, env) {
  return Boolean(env.WAFFO_SUB_STORE_ID) && event.storeId === env.WAFFO_SUB_STORE_ID;
}

function periodEndFrom(event, now) {
  const raw = event.data?.currentPeriodEnd;
  if (typeof raw === 'string' && Number.isFinite(Date.parse(raw))) return new Date(raw).toISOString();
  return new Date(new Date(now).getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();
}

async function readBody(request, limit) {
  const reader = request.body?.getReader();
  if (reader) {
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
  return '';
}

async function sendSubscriptionEmail(env, email, subject, text, idempotencyRef) {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json', 'Idempotency-Key': idempotencyRef },
    body: JSON.stringify({ from: 'Beatmaker <pro-keys@aibeatmaker.org>', to: [email], subject, text }),
  });
  if (!response.ok) throw new Error('subscription-email-failed');
}

// The subscriber's key is a signed token bound to the subscription id; it
// carries no order and expires with the subscription period, so verify
// checks the pro_subscriptions row instead of pro_license_keys.
export async function issueSubscriptionKey(env, subscriptionId, email, iat) {
  const payload = { v: 1, product: 'aibeatmaker-pro', t: 'subscription', keyId: subscriptionId, iat };
  const encoded = base64url(JSON.stringify(payload));
  const signature = await signatureFor(env.LICENSE_SECRET, encoded);
  const key = `AIM1.${encoded}.${signature}`;
  await sendSubscriptionEmail(env, email, 'Your Beatmaker Pro subscription is active', `Thanks for subscribing to Beatmaker Pro!\n\nYour subscription key:\n${key}\n\nCOMMERCIAL USE LICENSE\nYour subscription covers all Pro kits — including every new kit we ship while it is active — in unlimited personal and commercial productions, with no attribution required. Your subscription key is your certificate reference; certificates are issued per release from the license page while the subscription is active.\n\nOpen https://aibeatmaker.org, choose Unlock Pro and paste the complete key. Pro is verified online; saved beats stay on your device.\n\nSupport: https://aibeatmaker.org/contact/`, `beatmaker-subscription/${await digest(subscriptionId)}`);
}
async function digest(value) {
  return hex(await crypto.subtle.digest('SHA-256', encoder.encode(value)));
}

export async function handleSubscriptionEvent(event, env, action) {
  if (!env.LICENSE_DB || !env.LICENSE_SECRET || !env.RESEND_API_KEY) return json({ ok: true, skipped: 'subscription-storage-not-configured' });
  if (!matchSubscriptionStore(event, env)) return json({ ok: true, skipped: 'subscription-store-not-configured' });
  const data = event.data;
  const subscriptionId = data?.subscriptionId ?? data?.orderId;
  if (!textId(event.eventId) || !textId(subscriptionId)) return json({ ok: false, error: 'Event is missing its subscription or event ID.' }, 400);
  const db = env.LICENSE_DB;
  const eventKey = `${event.eventType}/${event.eventId}`;
  try {
    const recorded = await db.prepare('SELECT subscription_id FROM pro_subscription_events WHERE event_key=?').bind(eventKey).first();
    if (recorded) return json({ ok: true, duplicate: true });
    const now = new Date().toISOString();
    const periodEnd = periodEndFrom(event, now);
    await db.prepare('INSERT INTO pro_subscription_events (event_key,subscription_id,received_at) VALUES (?,?,?)').bind(eventKey, subscriptionId, now).run();
    if (action === 'started' || action === 'renewed') {
      const existing = await db.prepare('SELECT customer_email, created_at FROM pro_subscriptions WHERE subscription_id=?').bind(subscriptionId).first();
      await db.prepare(`INSERT INTO pro_subscriptions (subscription_id,customer_email,status,plan,current_period_end,cancel_at_period_end,created_at,updated_at) VALUES (?,?, 'active','creator-monthly',?,0,?,?)
        ON CONFLICT(subscription_id) DO UPDATE SET status='active', current_period_end=excluded.current_period_end, cancel_at_period_end=0, updated_at=excluded.updated_at`).bind(subscriptionId, data?.buyerEmail ?? existing?.customer_email ?? null, periodEnd, existing?.created_at ?? now, now).run();
      const fresh = !existing;
      const email = data?.buyerEmail ?? existing?.customer_email;
      if (email && textId(email) && (fresh || action === 'renewed')) {
        await issueSubscriptionKey(env, subscriptionId, email, now);
      }
      return json({ ok: true, subscription: subscriptionId, status: 'active', current_period_end: periodEnd });
    }
    if (action === 'paymentFailed') {
      await db.prepare("UPDATE pro_subscriptions SET status='past_due', updated_at=? WHERE subscription_id=?").bind(now, subscriptionId).run();
      return json({ ok: true, subscription: subscriptionId, status: 'past_due' });
    }
    if (action === 'canceled') {
      // Cancellation keeps the paid period; access lapses at period end.
      if (data?.immediate === true) await db.prepare("UPDATE pro_subscriptions SET status='canceled', updated_at=? WHERE subscription_id=?").bind(now, subscriptionId).run();
      else await db.prepare('UPDATE pro_subscriptions SET cancel_at_period_end=1, updated_at=? WHERE subscription_id=?').bind(now, subscriptionId).run();
      return json({ ok: true, subscription: subscriptionId, canceled: true });
    }
    return json({ ok: true, skipped: 'unhandled-subscription-action' });
  } catch (error) {
    console.error('subscription-event-storage-failed');
    return json({ ok: false, error: 'Subscription service is temporarily unavailable. Please retry.' }, 503);
  }
}

// verify extension: subscription tokens carry t='subscription' and check the
// pro_subscriptions row (period, not revocation table). Exported so
// license.js can delegate inside its existing HMAC/payload checks.
export async function verifySubscriptionPayload(env, payload) {
  try {
    const row = await env.LICENSE_DB.prepare('SELECT status,current_period_end,cancel_at_period_end FROM pro_subscriptions WHERE subscription_id=?').bind(payload.keyId).first();
    if (!row || row.status === 'canceled' || !(row.current_period_end > new Date().toISOString())) return { valid: false, error: 'This subscription is no longer active.' };
    return { valid: true, product: payload.product, plan: 'pro', kind: 'subscription', keyId: payload.keyId, renewsAt: row.current_period_end };
  } catch {
    return { valid: false, error: 'License service is temporarily unavailable. Please retry.' };
  }
}

// Commercial license certificates (ShipSite spec): up to 30 per subscription
// month, issued server-side with an order reference, surviving cancellation
// (rows are never deleted).
export async function handleCertificateIssue(request, env) {
  if (request.method !== 'POST') return json({ ok: false, error: 'Certificate endpoint accepts POST only.' }, 405);
  if (!env.LICENSE_SECRET || !env.LICENSE_DB) return json({ ok: false, error: 'Certificate service is temporarily unavailable.' }, 503);
  let key, payload;
  try {
    key = String(JSON.parse(await readBody(request, 8192)).key ?? '').trim();
    if (!/^AIM1\.[A-Za-z0-9_-]+\.[0-9a-f]{32}$/.test(key)) throw new Error('key-format');
    payload = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(key.split('.')[1].replaceAll('-', '+').replaceAll('_', '/')), char => char.charCodeAt(0))));
  } catch { return json({ ok: false, error: 'Paste the complete subscription key.' }, 401); }
  const expected = await signatureFor(env.LICENSE_SECRET, key.split('.')[1]);
  if (!crypto.subtle.timingSafeEqual(encoder.encode(expected), encoder.encode(key.split('.')[2])) || payload?.t !== 'subscription' || !textId(payload.keyId)) return json({ ok: false, error: 'Key is not recognized.' }, 401);
  try {
    const db = env.LICENSE_DB;
    const row = await db.prepare('SELECT status,current_period_end FROM pro_subscriptions WHERE subscription_id=?').bind(payload.keyId).first();
    if (!row || row.status === 'canceled' || !(row.current_period_end > new Date().toISOString())) return json({ ok: false, error: 'This subscription is no longer active.' }, 401);
    const period = row.current_period_end.slice(0, 7);
    const used = await db.prepare('SELECT COUNT(*) AS n FROM pro_license_certificates WHERE subscription_id=? AND period=?').bind(payload.keyId, period).first();
    if (used.n >= CERTIFICATES_PER_MONTH) return json({ ok: false, error: 'Monthly certificate quota reached (30).' }, 429);
    const certificateId = `CERT-${hex(crypto.getRandomValues(new Uint8Array(8)))}`;
    const orderRef = `${payload.keyId}/${period}/${used.n + 1}`;
    await db.prepare('INSERT INTO pro_license_certificates (certificate_id,subscription_id,order_ref,period,issued_at) VALUES (?,?,?,?,?)').bind(certificateId, payload.keyId, orderRef, period, new Date().toISOString()).run();
    return json({
      ok: true,
      certificateId,
      orderRef,
      period,
      certificate: `COMMERCIAL USE LICENSE CERTIFICATE — ${certificateId}\nIssued to Beatmaker Pro subscription ${payload.keyId} (order ref ${orderRef}) for the ${period} billing month. Covers beats produced with Beatmaker Pro kits in unlimited personal and commercial productions, no attribution required. The certificate remains valid after any cancellation.`,
    });
  } catch {
    return json({ ok: false, error: 'Certificate service is temporarily unavailable. Please retry.' }, 503);
  }
}
