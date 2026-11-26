import assert from 'node:assert/strict';
import test from 'node:test';
import Stripe from 'stripe';
import { verifyStripeWebhookEvent } from './stripeWebhook.js';

test('verifies Stripe webhook signatures with the async Web Crypto provider', async () => {
  const stripeClient = new Stripe('sk_test_webhook');
  const cryptoProvider = Stripe.createSubtleCryptoProvider();
  const secret = 'whsec_test_secret';
  const payload = JSON.stringify({
    id: 'evt_test_webhook',
    object: 'event',
    api_version: '2023-08-16',
    created: 1710000000,
    data: { object: { id: 'cs_test_checkout', object: 'checkout.session' } },
    livemode: false,
    pending_webhooks: 1,
    request: { id: null, idempotency_key: null },
    type: 'checkout.session.completed',
  });
  const signature = await stripeClient.webhooks.generateTestHeaderStringAsync({ payload, secret, cryptoProvider });

  const event = await verifyStripeWebhookEvent(stripeClient, payload, signature, secret);
  assert.equal(event.id, 'evt_test_webhook');

  await assert.rejects(verifyStripeWebhookEvent(stripeClient, `${payload} `, signature, secret));
});