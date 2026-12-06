import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import { createHmac, generateKeyPairSync, sign, timingSafeEqual, webcrypto } from 'node:crypto';
import worker from '../src/index.js';

Object.defineProperty(globalThis, 'crypto', { value: webcrypto, configurable: true });
Object.defineProperty(crypto.subtle, 'timingSafeEqual', { value: (a, b) => timingSafeEqual(Buffer.from(a), Buffer.from(b)) });
const pair = generateKeyPairSync('rsa', { modulusLength: 2048 });
const secret = 'unit-test-only-license-secret-not-a-production-credential';
const config = JSON.parse(await readFile(new URL('../wrangler.jsonc', import.meta.url), 'utf8'));
const migration = await readFile(new URL('../migrations/license/0001_pro_delivery.sql', import.meta.url), 'utf8');
let assertions = 0;

function setup() {
  const sql = new DatabaseSync(':memory:'); sql.exec(migration);
  const db = {
    prepare(query) { return { bind(...values) { return {
      async first() { return sql.prepare(query).get(...values) ?? null; },
      async run() { return { meta: { changes: Number(sql.prepare(query).run(...values).changes) } }; },
      query, values,
    }; } }; },
    async batch(statements) {
      sql.exec('BEGIN');
      try {
        const results = statements.map(statement => ({ meta: { changes: Number(sql.prepare(statement.query).run(...statement.values).changes) } }));
        sql.exec('COMMIT'); return results;
      } catch (error) { sql.exec('ROLLBACK'); throw error; }
    },
  };
  const env = { LICENSE_DB: db, LICENSE_SECRET: secret, WAFFO_WEBHOOK_PUBLIC_KEY: pair.publicKey.export({ type: 'spki', format: 'pem' }), RESEND_API_KEY: 'unit-test-no-network', WAFFO_STORE_ID: 'STO_test', WAFFO_PRODUCT_ID: 'PROD_test', WAFFO_PRODUCT_NAME: 'Beatmaker Pro', WAFFO_ALLOWED_SUBTOTALS: config.vars.WAFFO_ALLOWED_SUBTOTALS };
  return { sql, env, db };
}

function order(id = 'ORD_test') {
  return { eventId: `event-${id}`, eventType: 'order.completed', storeId: 'STO_test', mode: 'prod', data: { orderId: id, orderStatus: 'completed', paymentStatus: 'succeeded', buyerEmail: 'buyer@example.invalid', productName: 'Beatmaker Pro', productMetadata: { beatmaker_product_id: 'PROD_test' }, currency: 'USD', listPrice: { subtotal: '19.00', total: '20.52' }, chargedAmount: '20.52' } };
}
function signed(event, timestamp = Date.now()) {
  const raw = JSON.stringify(event);
  const signature = sign('RSA-SHA256', Buffer.from(`${timestamp}.${raw}`), pair.privateKey).toString('base64');
  return new Request('https://aibeatmaker.org/api/license/webhook', { method: 'POST', headers: { 'x-waffo-signature': `t=${timestamp},v1=${signature}` }, body: raw });
}
function verify(key, env) { return worker.fetch(new Request('https://aibeatmaker.org/api/license/verify', { method: 'POST', body: JSON.stringify({ key }) }), env); }
function legacyKey(orderId) {
  const payload = { v: 1, product: 'aibeatmaker-pro', keyId: 'old-key', iat: '2026-11-28T00:00:00.000Z', ...(orderId ? { orderId } : {}) };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `AIM1.${encoded}.${createHmac('sha256', secret).update(encoded).digest('hex').slice(0, 32)}`;
}

const requests = [];
const delivered = new Map();
let failEmail = false;
globalThis.fetch = async (url, options) => {
  assert.equal(url, 'https://api.resend.com/emails', 'No test may send any external request');
  const body = JSON.parse(options.body);
  const idempotencyKey = options.headers['Idempotency-Key'];
  requests.push({ body, idempotencyKey });
  await new Promise(resolve => setImmediate(resolve));
  if (failEmail) return new Response('{}', { status: 500 });
  if (delivered.has(idempotencyKey)) assert.deepEqual(body, delivered.get(idempotencyKey));
  delivered.set(idempotencyKey, body);
  return new Response('{"id":"test-email"}', { status: 200 });
};

// Invalid data and wrong commercial identities must never produce a license.
for (const mutation of [
  e => { e.storeId = 'STO_other'; },
  e => { e.data.productMetadata.beatmaker_product_id = 'PROD_other'; },
  e => { delete e.data.productMetadata; e.data.productName = 'Other product'; },
  e => { e.data.currency = 'EUR'; },
  e => { e.data.listPrice.subtotal = '0.01'; },
  e => { e.data.chargedAmount = '0.00'; },
  e => { e.data.paymentStatus = 'failed'; },
  e => { e.data.buyerEmail = ''; },
  e => { e.eventId = ''; },
]) {
  const { env, sql } = setup(); const e = order(); mutation(e);
  assert.ok((await worker.fetch(signed(e), env)).status >= 400);
  assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM pro_license_orders').get().n, 0); assertions++;
}
{
  const { env, sql } = setup(); const e = order(); e.mode = 'test';
  assert.equal((await worker.fetch(signed(e), env)).status, 200);
  assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM pro_license_events').get().n, 0);
  assert.equal((await worker.fetch(signed(order(), Date.now() - 46 * 60000), env)).status, 401);
  assert.equal((await worker.fetch(signed(order(), Date.now() + 120000), env)).status, 401);
  const invalid = signed(order()); invalid.headers.set('x-waffo-signature', 't=1,v1=broken');
  assert.equal((await worker.fetch(invalid, env)).status, 401);
  assert.equal((await verify('AIM1.invalid.invalid', env)).status, 401); assertions++;
}

// Parallel callbacks and later redelivery produce one durable order and key.
{
  const { env, sql } = setup(); const e = order('ORD_parallel');
  const start = requests.length;
  const responses = await Promise.all([worker.fetch(signed(e), env), worker.fetch(signed(e), env)]);
  assert.ok(responses.some(r => r.status === 200));
  assert.equal(requests.length - start, 1);
  assert.equal((await worker.fetch(signed(e), env)).status, 200);
  assert.equal(requests.length - start, 1);
  const key = requests.at(-1).body.text.match(/AIM1\.[\w-]+\.[a-f0-9]{32}/)[0];
  assert.equal((await verify(key, env)).status, 200);
  assert.ok(sql.prepare('SELECT activated_at FROM pro_license_orders WHERE order_id=?').get(e.data.orderId).activated_at);
  assert.equal((await verify(key, { ...env })).status, 200, 'A fresh client/env must restore the same license');
  const refund = { ...e, eventId: 'refund-parallel', eventType: 'refund.succeeded', data: { ...e.data, refundStatus: 'succeeded' } };
  assert.equal((await worker.fetch(signed(refund), env)).status, 200);
  assert.equal((await verify(key, env)).status, 401);
  assert.equal((await worker.fetch(signed(e), env)).status, 200);
  assert.equal(requests.length - start, 1, 'Replayed purchases cannot reactivate refunded orders'); assertions++;
}

// Refund-before-purchase ordering must not resurrect access.
{
  const { env } = setup(); const e = order('ORD_out_of_order');
  const start = requests.length;
  assert.equal((await worker.fetch(signed({ ...e, eventType: 'refund.succeeded', eventId: 'refund-first' }), env)).status, 200);
  assert.equal((await worker.fetch(signed(e), env)).status, 200);
  assert.equal(requests.length, start); assertions++;
}

// Retrying a failed email preserves the issued key and provider idempotency key.
{
  const { env } = setup(); const e = order('ORD_retry');
  failEmail = true;
  assert.equal((await worker.fetch(signed(e), env)).status, 503);
  const first = requests.at(-1);
  failEmail = false;
  assert.equal((await worker.fetch(signed(e), env)).status, 200);
  assert.deepEqual(requests.at(-1), first); assertions++;
}

// Real historical signed keys are imported, not invalidated by the migration.
{
  const { env, sql } = setup();
  const manual = legacyKey();
  assert.equal((await verify(manual, env)).status, 200);
  const old = legacyKey('ORD_historical');
  assert.equal((await verify(old, env)).status, 200);
  const e = order('ORD_historical');
  delete env.WAFFO_STORE_ID; delete env.WAFFO_PRODUCT_NAME;
  assert.equal((await worker.fetch(signed({ ...e, eventType: 'refund.succeeded' }), env)).status, 200, 'Known historical orders can be refunded without re-selling them');
  assert.equal((await verify(old, env)).status, 401);
  sql.prepare('UPDATE pro_license_keys SET revoked_at=? WHERE order_id IS NULL').run(new Date().toISOString());
  assert.equal((await verify(manual, env)).status, 401); assertions++;
}

// Separate historical/new price versions and metadata-free official payloads.
{
  const { env } = setup(); const e = order('ORD_299');
  delete e.data.productMetadata; e.data.listPrice.subtotal = '2.99'; e.data.chargedAmount = '2.99';
  assert.equal((await worker.fetch(signed(e), env)).status, 200);
  assert.equal((await verify(legacyKey(), { ...env, LICENSE_DB: null })).status, 503); assertions++;
}
{
  const { env } = setup(); const e = order('ORD_promo');
  delete e.data.productMetadata; e.data.listPrice.subtotal = '9.50'; e.data.chargedAmount = '10.26';
  assert.equal((await worker.fetch(signed(e), env)).status, 200);
  const key = requests.at(-1).body.text.match(/AIM1\.[\w-]+\.[a-f0-9]{32}/)[0];
  assert.equal((await verify(key, env)).status, 200); assertions++;
}

// Event identity cannot silently move to a different order, even concurrently.
{
  const { env, sql } = setup(); const a = order('ORD_a'), b = order('ORD_b');
  b.eventId = a.eventId;
  const results = await Promise.all([worker.fetch(signed(a), env), worker.fetch(signed(b), env)]);
  assert.ok(results.some(r => r.status >= 400));
  assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM pro_license_orders').get().n, 1); assertions++;
}
console.log(`PASS: ${assertions} lifecycle scenarios; signature, product/price checks, durable dedupe, email retry, legacy activation, refund and event ordering. No external emails or payments.`);
