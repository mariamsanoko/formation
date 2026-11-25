import Stripe from 'stripe';
import { env } from 'cloudflare:workers';

let stripeInstance = null;

export const getStripeClient = () => {
  if (!stripeInstance) {
    const secretKey = env.STRIPE_SECRET_KEY;

    if (!secretKey) {
      throw new Error('The STRIPE_SECRET_KEY Cloudflare secret is not configured.');
    }

    stripeInstance = new Stripe(secretKey, {
      apiVersion: '2023-08-16', // ou votre version actuelle
      typescript: true,
    });
  }
  return stripeInstance;
};