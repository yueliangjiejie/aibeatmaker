// Run after `wrangler deploy --dry-run --outdir <bundle>`, using Miniflare
// from the installed Wrangler dependency tree via NODE_PATH. No live services.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { createHmac, generateKeyPairSync, sign } from 'node:crypto';
const { Miniflare, convertV4MiniflareOptions } = createRequire(import.meta.url)('miniflare');
const bundle = process.argv[2];
if (!bundle) throw new Error('Pass the dry-run Worker index.js bundle path.');
const pair = generateKeyPairSync('rsa', { modulusLength: 2048 });
const secret = 'runtime-test-only-not-a-production-secret';
const messages = [];
const mf = new Miniflare(convertV4MiniflareOptions({
  workers: [{
  name: 'license-runtime',
  modules: true, script: await readFile(bundle, 'utf8'), compatibilityDate: '2026-11-12',
  d1Databases: { LICENSE_DB: 'license-runtime-test' },
  bindings: { LICENSE_SECRET: secret, RESEND_API_KEY: 'test-only-no-network', WAFFO_WEBHOOK_PUBLIC_KEY: pair.publicKey.export({ type: 'spki', format: 'pem' }), WAFFO_STORE_ID: 'STO_test', WAFFO_PRODUCT_NAME: 'Beatmaker Pro', WAFFO_ALLOWED_SUBTOTALS: '19.00' },
  outboundService: async request => {
    assert.equal(request.url, 'https://api.resend.com/emails');
    messages.push(await request.json());
    return new Response('{"id":"mock-email"}', { headers: { 'content-type': 'application/json' } });
  },
  }],
}));
try {
  const db = await mf.getD1Database('LICENSE_DB');
  const migration = await readFile(new URL('../migrations/license/0001_pro_delivery.sql', import.meta.url), 'utf8');
  for (const statement of migration.split(';').filter(s => s.trim())) await db.prepare(statement).run();
  const payload = Buffer.from(JSON.stringify({ v: 1, product: 'aibeatmaker-pro', keyId: 'legacy', iat: '2026-11-28T00:00:00.000Z' })).toString('base64url');
  const oldKey = `AIM1.${payload}.${createHmac('sha256', secret).update(payload).digest('hex').slice(0, 32)}`;
  const verify = key => mf.dispatchFetch('https://aibeatmaker.org/api/license/verify', { method: 'POST', body: JSON.stringify({ key }) });
  assert.equal((await verify(oldKey)).status, 200, 'Real workerd crypto + D1 must accept a historical key');
  assert.equal((await verify(`${oldKey}broken`)).status, 401);
  const event = { eventType: 'order.completed', eventId: 'runtime-paid', mode: 'prod', storeId: 'STO_test', data: { orderId: 'ORD_runtime', buyerEmail: 'buyer@example.invalid', productName: 'Beatmaker Pro', currency: 'USD', listPrice: { subtotal: '19.00' }, chargedAmount: '19.00' } };
  const webhook = e => {
    const body = JSON.stringify(e), timestamp = Date.now();
    const signature = sign('RSA-SHA256', Buffer.from(`${timestamp}.${body}`), pair.privateKey).toString('base64');
    return mf.dispatchFetch('https://aibeatmaker.org/api/license/webhook', { method: 'POST', headers: { 'x-waffo-signature': `t=${timestamp},v1=${signature}` }, body });
  };
  assert.equal((await webhook(event)).status, 200);
  assert.equal((await webhook(event)).status, 200);
  assert.equal(messages.length, 1);
  const issued = messages[0].text.match(/AIM1\.[\w-]+\.[a-f0-9]{32}/)[0];
  assert.equal((await verify(issued)).status, 200);
  assert.equal((await webhook({ ...event, eventId: 'runtime-refund', eventType: 'refund.succeeded' })).status, 200);
  assert.equal((await verify(issued)).status, 401);
  assert.equal((await webhook(event)).status, 200);
  assert.equal(messages.length, 1);
  console.log('PASS: real workerd/D1/RSA/HMAC lifecycle, historical key, one mocked email, replay and refund revocation. No external service was called.');
} finally { await mf.dispose(); }
