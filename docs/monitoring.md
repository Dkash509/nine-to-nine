# Crash and error monitoring (Sentry)

The app is wired for Sentry but stays completely off until you provide a DSN.
With no `EXPO_PUBLIC_SENTRY_DSN`, every monitoring call is a no-op and the native
build integration is skipped, so local and Expo Go runs are unchanged.

## What is wired

- `src/services/monitoring.ts` - `initMonitoring`, `captureError`,
  `setMonitoringUser`, `wrapRoot`. All guarded by the DSN.
- `index.ts` - calls `initMonitoring()` at startup and wraps the root with
  Sentry's error boundary via `wrapRoot`.
- `src/store/auth.ts` - tags events with the signed-in user id (id only, no
  personal data) and clears it on sign out.
- Every event is tagged `appVariant = customer | staff | rider` so you can tell
  the three apps apart in one Sentry project.
- `app.config.js` - adds the `@sentry/react-native` build plugin only when a DSN
  is set.

## Enable it

1. Create a project at https://sentry.io (React Native platform). Copy the DSN.
2. Add to `.env`:

   ```
   EXPO_PUBLIC_SENTRY_DSN=https://xxxx@oyyy.ingest.sentry.io/zzzz
   ```

3. For source maps in release builds, also set (used by the build plugin):

   ```
   SENTRY_ORG=your-org-slug
   SENTRY_PROJECT=your-project-slug
   SENTRY_AUTH_TOKEN=your-auth-token
   ```

   `SENTRY_AUTH_TOKEN` should be an EAS secret, not committed:
   `eas secret:create --name SENTRY_AUTH_TOKEN --value <token>`.

4. Restart the dev server. To confirm wiring, call `captureError(new Error('test'))`
   somewhere temporary and check the Sentry dashboard.

## Notes

- Native crash reporting and source maps require a dev build or store build
  (`eas build`), not Expo Go.
- Screenshots and view hierarchies are disabled on purpose because orders carry
  customer names, phones, and addresses.
- Use `captureError(err, { context })` in catch blocks where a failure is hidden
  from the user for UX but should still reach us.
