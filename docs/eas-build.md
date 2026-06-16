# Building and releasing the three apps (EAS)

One codebase ships as three installable apps. The variant is selected at build
time by `EXPO_PUBLIC_APP_VARIANT`, which the EAS profiles in `eas.json` set for
you. `app.config.js` then gives each variant its own name, bundle id, package,
and deep-link scheme so all three can sit on one phone.

| Variant  | App name        | Bundle id / package    | Scheme         |
| -------- | --------------- | ---------------------- | -------------- |
| customer | 9TO9 Shawarma   | `app.nineto9.customer` | `nineto9`      |
| staff    | 9TO9 Kitchen    | `app.nineto9.staff`    | `nineto9staff` |
| rider    | 9TO9 Rider      | `app.nineto9.rider`    | `nineto9rider` |

## One-time setup

```bash
npm install -g eas-cli
eas login
eas init            # links the project, writes extra.eas.projectId
```

`.env` is not gitignored, so the public Supabase URL and anon key are uploaded
with the build automatically. No secrets are embedded in `eas.json`.

## Test builds (install on a real phone, no store)

```bash
eas build --profile customer-preview --platform android
eas build --profile staff-preview    --platform android
eas build --profile rider-preview    --platform android
```

Each produces an installable APK link. Use `--platform ios` for a TestFlight
build (needs an Apple Developer account).

## Store builds

```bash
eas build --profile customer-production --platform all
eas submit --profile production --platform ios     # or android
```

Repeat per variant. Each variant is a separate store listing because the bundle
ids differ.

## Over-the-air updates

Profiles set a `channel` (eg `customer-production`). After a JS-only change:

```bash
eas update --channel customer-production --message "menu copy fix"
```
