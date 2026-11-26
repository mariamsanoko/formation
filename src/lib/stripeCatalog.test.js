import assert from 'node:assert/strict';
import test from 'node:test';
import { getStripeOffer, isStripeCheckoutEnabled, parseStripePriceCatalog } from './stripeCatalog.js';

test('parses server-side one-time and subscription offers', () => {
  const catalog = parseStripePriceCatalog(
    JSON.stringify({
      'pack-prompts': { priceId: 'price_test123', mode: 'payment', name: 'Pack de prompts' },
      'pricing-premium': { priceId: 'price_test456', mode: 'subscription' },
    })
  );

  assert.deepEqual(catalog['pack-prompts'], {
    priceId: 'price_test123',
    mode: 'payment',
    name: 'Pack de prompts',
  });
  assert.deepEqual(catalog['pricing-premium'], { priceId: 'price_test456', mode: 'subscription' });
});

test('rejects invalid or incomplete Stripe catalog configuration', () => {
  assert.throws(() => parseStripePriceCatalog(''), /not configured/);
  assert.throws(() => parseStripePriceCatalog('{'), /valid JSON/);
  assert.throws(() => parseStripePriceCatalog('[]'), /JSON object/);
  assert.throws(() => parseStripePriceCatalog('{"offer":{"priceId":"not-a-price","mode":"payment"}}'), /Price ID/);
  assert.throws(() => parseStripePriceCatalog('{"offer":{"priceId":123,"mode":"payment"}}'), /Price ID/);
  assert.throws(() => parseStripePriceCatalog('{"offer":{"priceId":"price_test123","mode":"invalid"}}'), /mode/);
});

test('does not resolve unknown or malformed client offer IDs', () => {
  const catalog = parseStripePriceCatalog('{"valid-offer":{"priceId":"price_test123","mode":"payment"}}');

  assert.equal(getStripeOffer(catalog, 'unknown-offer'), null);
  assert.equal(getStripeOffer(catalog, 'price_test123'), null);
});

test('checkout is disabled unless explicitly enabled', () => {
  assert.equal(isStripeCheckoutEnabled(undefined), false);
  assert.equal(isStripeCheckoutEnabled('false'), false);
  assert.equal(isStripeCheckoutEnabled('true'), true);
});