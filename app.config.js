// Dynamic config layered on top of the static app.json. One codebase ships as
// three installable apps; the variant is chosen by EXPO_PUBLIC_APP_VARIANT at
// build time (see eas.json profiles). Each variant gets its own name, bundle
// identifier, package, and deep-link scheme so they coexist on one device.

const VARIANTS = {
  customer: {
    name: '9TO9 Shawarma',
    slug: 'nine-to-nine',
    id: 'app.nineto9.customer',
    scheme: 'nineto9',
  },
  staff: {
    name: '9TO9 Kitchen',
    slug: 'nine-to-nine-staff',
    id: 'app.nineto9.staff',
    scheme: 'nineto9staff',
  },
  rider: {
    name: '9TO9 Rider',
    slug: 'nine-to-nine-rider',
    id: 'app.nineto9.rider',
    scheme: 'nineto9rider',
  },
};

module.exports = ({ config }) => {
  const raw = process.env.EXPO_PUBLIC_APP_VARIANT;
  const variant = raw === 'staff' ? 'staff' : raw === 'rider' ? 'rider' : 'customer';
  const v = VARIANTS[variant];

  // Sentry's native build integration is added only when a DSN is configured,
  // so unconfigured builds stay clean. Source-map upload uses SENTRY_ORG /
  // SENTRY_PROJECT when present (see docs/monitoring.md).
  const sentryEnabled = !!process.env.EXPO_PUBLIC_SENTRY_DSN;
  const sentryPlugin = sentryEnabled
    ? [['@sentry/react-native', { organization: process.env.SENTRY_ORG, project: process.env.SENTRY_PROJECT }]]
    : [];

  return {
    ...config,
    name: v.name,
    slug: v.slug,
    scheme: v.scheme,
    plugins: [...(config.plugins ?? []), ...sentryPlugin],
    ios: {
      ...config.ios,
      bundleIdentifier: v.id,
    },
    android: {
      ...config.android,
      package: v.id,
    },
    extra: {
      ...config.extra,
      appVariant: variant,
    },
  };
};
