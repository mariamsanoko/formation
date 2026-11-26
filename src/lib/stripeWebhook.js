import Stripe from 'stripe';

const cryptoProvider = Stripe.createSubtleCryptoProvider();

export const verifyStripeWebhookEvent = (stripeClient, payload, signature, secret) =>
  stripeClient.webhooks.constructEventAsync(payload, signature, secret, undefined, cryptoProvider);