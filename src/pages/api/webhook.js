export const prerender = false;

import { getStripeClient } from '~/lib/stripeClient.js';
import { verifyStripeWebhookEvent } from '~/lib/stripeWebhook.js';
import { env } from 'cloudflare:workers';

export async function POST({ request }) {
    const signature = request.headers.get('stripe-signature');
    const webhookSecret = env.STRIPE_WEBHOOK_SECRET;

    if (!webhookSecret) {
        return new Response('The STRIPE_WEBHOOK_SECRET Cloudflare secret is not configured.', { status: 500 });
    }

    if (!env.STRIPE_SECRET_KEY) {
        return new Response('The STRIPE_SECRET_KEY Cloudflare secret is not configured.', { status: 500 });
    }

    if (!signature) {
        return new Response('Missing Stripe signature.', { status: 400 });
    }

    let event;
    try {
        const body = await request.text();
        event = await verifyStripeWebhookEvent(getStripeClient(), body, signature, webhookSecret);
    } catch (err) {
        console.error('Stripe webhook signature verification failed:', err.message);
        return new Response('Invalid Stripe webhook payload or signature.', { status: 400 });
    }

    if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
        const session = event.data.object;
        console.log('Stripe checkout payment confirmed:', {
            eventId: event.id,
            eventType: event.type,
            sessionId: session.id,
            offerId: session.metadata?.offerId,
        });
    }

    return new Response(JSON.stringify({ received: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
    });
}