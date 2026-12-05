// Manual license key issuer for Beatmaker Pro; it does not write the database.
// The Worker verifies the signature and registers activation/revocation state.
//
// Usage:
//   1. Create the signing secret once and store it in Cloudflare:
//        wrangler secret put LICENSE_SECRET
//      (Generate with: openssl rand -hex 32)
//   2. Issue keys (same machine, secret set in your shell):
//        LICENSE_SECRET=<the-secret> node license-issuer.mjs 10
//      Prints 10 keys like AIM1.<payload>.<signature>. Email one per customer.
//      The Worker needs the *same* secret to verify them.
import { createHmac, randomBytes } from 'node:crypto';

const secret = process.env.LICENSE_SECRET;
if (!secret || secret.length < 16) {
  console.error('Set LICENSE_SECRET in your shell (16+ chars). Example: openssl rand -hex 32');
  process.exit(1);
}

const count = Math.max(1, Math.min(100, Number(process.argv[2] ?? 1)));
for (let i = 0; i < count; i++) {
  const payload = { v: 1, product: 'aibeatmaker-pro', keyId: randomBytes(4).toString('hex'), iat: new Date().toISOString() };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = createHmac('sha256', secret).update(payloadB64).digest('hex').slice(0, 32);
  console.log(`AIM1.${payloadB64}.${signature}`);
}
