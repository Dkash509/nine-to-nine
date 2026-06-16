# Social sign-in (Google / Apple)

The app supports OAuth through Supabase using a provider-agnostic flow
(`signInWithProvider` in `src/services/auth.ts`). The code knows nothing about
any specific provider, so adding one is purely configuration.

The buttons stay hidden until you opt in with an env var, so nothing changes for
users until a provider is actually configured.

## How it works

1. Supabase builds the provider authorization URL.
2. The app opens it in a secure in-app browser (`expo-web-browser`).
3. The provider redirects back to `nineto9://auth-callback` with a PKCE `code`.
4. The app exchanges the code for a session (`exchangeCodeForSession`).

The client uses `flowType: 'pkce'`, the secure flow for native deep links.

## Enable a provider

### 1. Configure it in Supabase

Dashboard > Authentication > Providers > enable Google (or Apple) and paste the
client id / secret from that provider's console.

- Google: create an OAuth client at https://console.cloud.google.com . Add the
  Supabase callback `https://eqymkrhmfpxotgrsopvl.supabase.co/auth/v1/callback`
  as an authorized redirect URI.
- Apple: create a Services ID at https://developer.apple.com and add the same
  Supabase callback.

### 2. Add the app redirect to Supabase

Authentication > URL Configuration > Redirect URLs, add:

```
nineto9://auth-callback
```

(Plus `nineto9staff://auth-callback` / `nineto9rider://auth-callback` only if you
ever want social sign-in on those apps. Staff and riders use email today.)

### 3. Turn the buttons on

Add to `.env`:

```
EXPO_PUBLIC_AUTH_PROVIDERS=google,apple
```

Restart the dev server. The auth screen now shows the matching buttons.

## Testing notes

- OAuth deep links work in a dev build or a store build. In Expo Go the custom
  scheme is not registered, so test social sign-in with `eas build` rather than
  Expo Go.
- Apple requires native Sign in with Apple for App Store apps that offer other
  social logins. The current web-based flow is fine for testing; before iOS
  release, swap the Apple button to `expo-apple-authentication` and pass the
  identity token to `supabase.auth.signInWithIdToken`.
- Leaked-password protection (Auth > Password security) is a separate one-click
  toggle worth enabling at the same time.
