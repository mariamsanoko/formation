declare namespace Cloudflare {
  interface Env {
    STRIPE_CHECKOUT_ENABLED?: string;
    STRIPE_PRICE_CATALOG?: string;
    STRIPE_SECRET_KEY?: string;
    STRIPE_WEBHOOK_SECRET?: string;
    SUPABASE_ANON_KEY?: string;
    SUPABASE_URL?: string;
  }
}