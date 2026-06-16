const os = require('os');
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');
const { FileStore } = require('metro-cache');

const config = getDefaultConfig(__dirname);

// EXPO_PUBLIC_* values are inlined into the bundle at transform time. Running the
// three app variants (customer/staff/rider) at once from one project would share
// one Metro cache and bake whichever variant transformed first into all of them.
// Keying the cache directory by variant isolates each, so they can run together.
const variant = process.env.EXPO_PUBLIC_APP_VARIANT || 'customer';
config.cacheStores = [
  new FileStore({ root: path.join(os.tmpdir(), `metro-9to9-${variant}`) }),
];

module.exports = config;
