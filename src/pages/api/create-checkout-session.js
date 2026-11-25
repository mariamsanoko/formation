export const prerender = false;

import { getStripeClient } from '~/lib/stripeClient.js';
import { env } from 'cloudflare:workers';
import { getStripeOffer, isStripeCheckoutEnabled, parseStripePriceCatalog } from '~/lib/stripeCatalog.js';

const jsonResponse = (body, status = 200) =>
    new Response(JSON.stringify(body), {
        status,
        headers: {
            'Content-Type': 'application/json',
            'Cache-Control': 'no-store',
        },
    });

export async function POST({ request }) {
    try {
        const requestUrl = new URL(request.url);
        const origin = request.headers.get('origin');

        if (origin) {
            try {
                if (new URL(origin).origin !== requestUrl.origin) {
                    return jsonResponse({ error: 'Origine de requête invalide.' }, 403);
                }
            } catch {
                return jsonResponse({ error: 'Origine de requête invalide.' }, 403);
            }
        }

        if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
            return jsonResponse({ error: 'Le contenu doit être au format JSON.' }, 415);
        }

        const body = await request.text();
        if (body.length > 4096) {
            return jsonResponse({ error: 'La requête est trop volumineuse.' }, 413);
        }

        let data;
        try {
            data = JSON.parse(body);
        } catch {
            return jsonResponse({ error: 'Corps JSON invalide.' }, 400);
        }

        if (
            !data ||
            typeof data !== 'object' ||
            Array.isArray(data) ||
            Object.keys(data).length !== 1 ||
            typeof data.offerId !== 'string'
        ) {
            return jsonResponse({ error: 'Seul un identifiant d’offre est accepté.' }, 400);
        }

        if (!isStripeCheckoutEnabled(env.STRIPE_CHECKOUT_ENABLED)) {
            return jsonResponse({ error: 'Les paiements ne sont pas encore activés.' }, 503);
        }

        if (!env.STRIPE_SECRET_KEY || !env.STRIPE_WEBHOOK_SECRET) {
            return jsonResponse({ error: 'La configuration Stripe est incomplète.' }, 503);
        }

        let catalog;
        try {
            catalog = parseStripePriceCatalog(env.STRIPE_PRICE_CATALOG);
        } catch (error) {
            console.error('Stripe catalog configuration error:', error.message);
            return jsonResponse({ error: 'Le catalogue de paiement n’est pas configuré.' }, 503);
        }

        const offer = getStripeOffer(catalog, data.offerId);
        if (!offer) {
            return jsonResponse({ error: 'Cette offre n’est pas disponible au paiement.' }, 503);
        }

        const stripeClient = getStripeClient();

        const session = await stripeClient.checkout.sessions.create({
            mode: offer.mode,
            line_items: [
                {
                    price: offer.priceId,
                    quantity: 1,
                },
            ],
            success_url: new URL('/success?session_id={CHECKOUT_SESSION_ID}', requestUrl.origin).toString(),
            cancel_url: new URL('/pricing', requestUrl.origin).toString(),
            metadata: {
                offerId: data.offerId,
                offerName: offer.name || data.offerId,
            },
        });

        if (!session.url) {
            return jsonResponse({ error: 'Stripe n’a pas fourni d’URL de paiement.' }, 502);
        }

        return jsonResponse({ url: session.url });
    } catch (error) {
        console.error('Stripe checkout error:', error);

        return jsonResponse({ error: 'Une erreur est survenue pendant l’initialisation du paiement.' }, 500);
    }
}