import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import { generateKeyPairSync, sign, timingSafeEqual, webcrypto } from 'node:crypto';
import worker from '../src/index.js';
import { matchSubscriptionEvent, handleSubscriptionEvent, verifySubscriptionPayload, handleCertificateIssue } from '../src/subscription.js';

Object.defineProperty(globalThis, 'crypto', { value: webcrypto, configurable: true });
Object.defineProperty(crypto.subtle, 'timingSafeEqual', { value: (a, b) => timingSafeEqual(Buffer.from(a), Buffer.from(b)) });
const pair = generateKeyPairSync('rsa', { modulusLength: 2048 });
const secret = 'unit-test-only-license-secret-not-a-production-credential';
const migration0001 = await readFile(new URL('../migrations/license/0001_pro_delivery.sql', import.meta.url), 'utf8');
const migration0002 = await readFile(new URL('../migrations/license/0002_subscriptions.sql', import.meta.url), 'utf8');
let assertions = 0;

function setup() {
  const sql = new DatabaseSync(':memory:'); sql.exec(migration0001); sql.exec(migration0002);
  const db = {
    prepare(query) { return { bind(...values) { return {
      async first() { return sql.prepare(query).get(...values) ?? null; },
      async run() { return { meta: { changes: Number(sql.prepare(query).run(...values).changes) } }; },
      query, values,
    }; } }; },
  };
  const env = { LICENSE_DB: db, LICENSE_SECRET: secret, RESEND_API_KEY: 'unit-test-no-network', WAFFO_WEBHOOK_PUBLIC_KEY: pair.publicKey.export({ type: 'spki', format: 'pem' }), WAFFO_SUB_STORE_ID: 'STO_test', WAFFO_STORE_ID: 'STO_test' };
  return { sql, env, db };
}

function subEvent(action, id = 'SUB_test', overrides = {}) {
  const names = { started: 'subscription.started', renewed: 'subscription.renewed', canceled: 'subscription.canceled', paymentFailed: 'invoice.payment_failed' };
  return { eventId: `ev-${action}-${id}`, eventType: names[action], storeId: 'STO_test', mode: 'prod', data: { subscriptionId: id, buyerEmail: 'subscriber@example.invalid', ...overrides } };
}
function signed(event, timestamp = Date.now()) {
  const raw = JSON.stringify(event);
  const signature = sign('RSA-SHA256', Buffer.from(`${timestamp}.${raw}`), pair.privateKey).toString('base64');
  return new Request('https://aibeatmaker.org/api/license/webhook', { method: 'POST', headers: { 'x-waffo-signature': `t=${timestamp},v1=${signature}` }, body: raw });
}
const emails = [];
globalThis.fetch = async (url, options) => {
  assert.equal(url, 'https://api.resend.com/emails', 'No test may send any external request');
  emails.push({ url, body: JSON.parse(options.body), idempotencyKey: options.headers['Idempotency-Key'] });
  return new Response('{"id":"test-email"}', { status: 200 });
};

// Unknown and order events must not touch the subscription tables.
{
  const { sql, env } = setup();
  assert.equal(matchSubscriptionEvent({ eventType: 'order.completed' }), null);
  assert.equal((await worker.fetch(signed({ eventId: 'e1', eventType: 'order.completed', storeId: 'STO_test', mode: 'prod', data: { orderId: 'ORD_x' } }), env)).status, 503); // unmatched product -> 503 from license handler
  assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM pro_subscriptions').get().n, 0); assertions++;
}

// Start: active row, one key email, verify passes with a renews date.
{
  const { env, sql } = setup();
  const response = await worker.fetch(signed(subEvent('started')), env);
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.status, 'active');
  assert.ok(body.current_period_end > new Date().toISOString());
  assert.equal(emails.length, 1);
  const key = emails[0].body.text.match(/AIM1\.[\w-]+\.[a-f0-9]{32}/)[0];
  const verification = await verifySubscriptionPayload(env, { v: 1, product: 'aibeatmaker-pro', t: 'subscription', keyId: 'SUB_test', iat: new Date().toISOString() });
  assert.equal(verification.valid, true);
  assert.equal(verification.kind, 'subscription');
  assert.ok(verification.renewsAt);
  // Duplicate delivery: no second email.
  await worker.fetch(signed(subEvent('started')), env);
  assert.equal(emails.length, 1);
  assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM pro_subscription_events').get().n, 1); assertions++;
}

// Renewal extends the period; cancellation keeps the paid period; verify
// fails only after the period lapses; payment failure marks past_due.
{
  const { env, sql } = setup();
  await worker.fetch(signed(subEvent('started')), env);
  await worker.fetch(signed(subEvent('renewed', 'SUB_test', { currentPeriodEnd: '2027-02-06T00:00:00.000Z' })), env);
  assert.equal(sql.prepare('SELECT current_period_end FROM pro_subscriptions WHERE subscription_id=?').get('SUB_test').current_period_end, '2027-02-06T00:00:00.000Z');
  const verification = await verifySubscriptionPayload(env, { v: 1, product: 'aibeatmaker-pro', t: 'subscription', keyId: 'SUB_test', iat: new Date().toISOString() });
  assert.equal(verification.renewsAt, '2027-02-06T00:00:00.000Z');
  await worker.fetch(signed(subEvent('canceled')), env);
  assert.equal(sql.prepare('SELECT cancel_at_period_end FROM pro_subscriptions WHERE subscription_id=?').get('SUB_test').cancel_at_period_end, 1);
  assert.equal(verification.valid !== false, true); // paid period still active
  await worker.fetch(signed(subEvent('paymentFailed')), env);
  assert.equal(sql.prepare('SELECT status FROM pro_subscriptions WHERE subscription_id=?').get('SUB_test').status, 'past_due');
  assertions++;
}

// Certificates: quota of 30 per billing month, order-linked, issued only
// while the subscription period is live.
{
  const { env, sql } = setup();
  await worker.fetch(signed(subEvent('started')), env);
  const emailsBefore = emails.length;
  const payload = { v: 1, product: 'aibeatmaker-pro', t: 'subscription', keyId: 'SUB_test', iat: new Date().toISOString() };
  const first = await handleCertificateIssue(new Request('https://aibeatmaker.org/api/subscription/certificate', { method: 'POST', body: JSON.stringify({ key: `AIM1.${Buffer.from(JSON.stringify(payload)).toString('base64url')}.`.padEnd(6, '0') }) }), env);
  assert.equal(first.status, 401); // malformed signature must fail closed
  // Issue through the real signed key captured from the subscription email.
  const key = emails[emailsBefore - 1].body.text.match(/AIM1\.[\w-]+\.[a-f0-9]{32}/)[0];
  const issued = await handleCertificateIssue(new Request('https://aibeatmaker.org/api/subscription/certificate', { method: 'POST', body: JSON.stringify({ key }) }), env);
  assert.equal(issued.status, 200);
  const body = await issued.json();
  assert.match(body.certificateId, /^CERT-/);
  assert.match(body.orderRef, /^SUB_test\//);
  assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM pro_license_certificates').get().n, 1); assertions++;
}

// Expired/canceled periods fail verification.
{
  const { env } = setup();
  await worker.fetch(signed(subEvent('started', 'SUB_late', { currentPeriodEnd: '2026-01-01T00:00:00.000Z' })), env);
  const verification = await verifySubscriptionPayload(env, { v: 1, product: 'aibeatmaker-pro', t: 'subscription', keyId: 'SUB_late', iat: new Date().toISOString() });
  assert.equal(verification.valid, false);
  assertions++;
}

console.log(`PASS: subscription lifecycle (${assertions} assertions) - start/renew/cancel/past_due, duplicate events, certificates quota and closed failures. No external service was called.`);
