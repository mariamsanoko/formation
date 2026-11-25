import { createClient } from '@supabase/supabase-js';
import { env } from 'cloudflare:workers';

let supabaseInstance = null;

export const getSupabaseClient = () => {
  if (!supabaseInstance) {
    const url = env.SUPABASE_URL;
    const key = env.SUPABASE_ANON_KEY;

    if (!url || !key) {
      throw new Error('The SUPABASE_URL and SUPABASE_ANON_KEY Cloudflare variables are not configured.');
    }

    supabaseInstance = createClient(url, key, {
      auth: {
        flowType: 'pkce',
        autoRefreshToken: false,
        detectSessionInUrl: false,
        persistSession: false,
      },
    });
  }

  return supabaseInstance;
};