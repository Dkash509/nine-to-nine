// Expo inlines EXPO_PUBLIC_* variables at build time.
// See https://docs.expo.dev/guides/environment-variables/
declare const process: {
  env: {
    EXPO_PUBLIC_SUPABASE_URL?: string;
    EXPO_PUBLIC_SUPABASE_ANON_KEY?: string;
    EXPO_PUBLIC_APP_VARIANT?: string;
    EXPO_PUBLIC_DEMO?: string;
    EXPO_PUBLIC_PAYMENTS_MODE?: string;
    EXPO_PUBLIC_SHOP_AIRTEL?: string;
    EXPO_PUBLIC_SHOP_MTN?: string;
    [key: string]: string | undefined;
  };
};
