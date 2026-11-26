const offerIdPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const priceIdPattern = /^price_[A-Za-z0-9]+$/;

export const isStripeCheckoutEnabled = (value) => value === 'true';

export const parseStripePriceCatalog = (rawCatalog) => {
  if (typeof rawCatalog !== 'string' || !rawCatalog.trim()) {
    throw new Error('STRIPE_PRICE_CATALOG is not configured.');
  }

  let entries;

  try {
    entries = JSON.parse(rawCatalog);
  } catch {
    throw new Error('STRIPE_PRICE_CATALOG must contain valid JSON.');
  }

  if (!entries || typeof entries !== 'object' || Array.isArray(entries)) {
    throw new Error('STRIPE_PRICE_CATALOG must be a JSON object.');
  }

  const catalog = Object.create(null);

  for (const [offerId, offer] of Object.entries(entries)) {
    if (!offerIdPattern.test(offerId)) {
      throw new Error(`Invalid Stripe offer ID: ${offerId}.`);
    }

    if (!offer || typeof offer !== 'object' || Array.isArray(offer)) {
      throw new Error(`Invalid Stripe configuration for offer ${offerId}.`);
    }

    if (typeof offer.priceId !== 'string' || !priceIdPattern.test(offer.priceId)) {
      throw new Error(`Invalid Stripe Price ID for offer ${offerId}.`);
    }

    if (offer.mode !== 'payment' && offer.mode !== 'subscription') {
      throw new Error(`Invalid Stripe mode for offer ${offerId}.`);
    }

    if (offer.name !== undefined && (typeof offer.name !== 'string' || !offer.name.trim() || offer.name.length > 120)) {
      throw new Error(`Invalid display name for offer ${offerId}.`);
    }

    catalog[offerId] = {
      priceId: offer.priceId,
      mode: offer.mode,
      ...(offer.name ? { name: offer.name.trim() } : {}),
    };
  }

  return catalog;
};

export const getStripeOffer = (catalog, offerId) => {
  if (typeof offerId !== 'string' || !offerIdPattern.test(offerId)) {
    return null;
  }

  return catalog[offerId] ?? null;
};