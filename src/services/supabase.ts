import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { env, isSupabaseConfigured } from '../config/env';

// Null when the project is not configured, which keeps the app in local mode.
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(env.supabaseUrl, env.supabaseAnonKey, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
        // PKCE is the secure flow for native deep-link OAuth: the provider
        // returns a short-lived code that we exchange for a session in-app.
        flowType: 'pkce',
      },
    })
  : null;

// Use inside features that require the backend. Throws a clear error if called
// while unconfigured, instead of failing in a confusing way deeper down.
export function requireSupabase(): SupabaseClient {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY in .env.'
    );
  }
  return supabase;
}
