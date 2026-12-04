import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source = readFileSync('commerce.js', 'utf8');
const link = dataset => ({ dataset, listeners: {}, addEventListener(name, callback) { this.listeners[name] = callback; } });
const upgrade = link({ upgradeSource: 'studio_toolbar' });
const checkout = link({ checkoutPlan: 'pro' });
const events = [];
const document = {
  querySelector: () => ({ dataset: { pricingPlan: 'pro', priceUsd: '2.99' } }),
  querySelectorAll: selector => selector === '[data-upgrade-source]' ? [upgrade] : [checkout]
};
runInNewContext(source, { document, window: { plausible: (name, options) => events.push({ name, props: options.props }) } });
assert.equal(events.length, 1);
assert.equal(events[0].name, 'pricing_view');
upgrade.listeners.click(); checkout.listeners.click();
assert.deepEqual(events.map(event => event.name), ['pricing_view', 'upgrade_click', 'checkout']);
assert.equal(events[1].props.source, 'studio_toolbar');
assert.equal(events[2].props.displayed_price_usd, '2.99');
assert.ok(!events.some(event => event.name === 'purchase'));
for (const event of events) {
  assert.ok(Object.keys(event.props).every(key => ['plan', 'displayed_price_usd', 'source'].includes(key)));
}
runInNewContext(source, { document, window: {} }); // A blocked tracker must not break links.
upgrade.listeners.click(); checkout.listeners.click();
console.log('PASS: upgrade/pricing/checkout intent, no fabricated purchase, bounded properties, blocked-tracker resilience.');
