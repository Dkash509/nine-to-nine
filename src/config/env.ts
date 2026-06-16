// Central place to read environment configuration. When Supabase values are
// absent, the app stays in local mode and every existing feature keeps working.
export const env = {
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '',
};

export const isSupabaseConfigured =
  env.supabaseUrl.length > 0 && env.supabaseAnonKey.length > 0;

export const APP_VERSION = '1.0.0';

// Which app this build runs as. One codebase, three apps:
// EXPO_PUBLIC_APP_VARIANT=staff | rider, otherwise the customer app loads.
export const APP_VARIANT: 'customer' | 'staff' | 'rider' =
  process.env.EXPO_PUBLIC_APP_VARIANT === 'staff'
    ? 'staff'
    : process.env.EXPO_PUBLIC_APP_VARIANT === 'rider'
    ? 'rider'
    : 'customer';

export const isStaffApp = APP_VARIANT === 'staff';
export const isRiderApp = APP_VARIANT === 'rider';

// Social sign-in providers to surface on the auth screen, as a comma list, eg
// EXPO_PUBLIC_AUTH_PROVIDERS=google,apple. Empty means email/password only.
// A button appears only after the matching provider is enabled in Supabase, so
// this stays off until you configure it. Order is preserved for display.
export const authProviders: ReadonlyArray<'google' | 'apple'> = (
  process.env.EXPO_PUBLIC_AUTH_PROVIDERS ?? ''
)
  .split(',')
  .map((s) => s.trim().toLowerCase())
  .filter((s): s is 'google' | 'apple' => s === 'google' || s === 'apple');

// Offline demo mode: feeds the app sample data so screens can be previewed
// without a Supabase backend. A development affordance, not for production.
export const isDemo = process.env.EXPO_PUBLIC_DEMO === '1' || process.env.EXPO_PUBLIC_DEMO === 'true';
