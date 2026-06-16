import { registerRootComponent } from 'expo';

import App from './App';
import { initMonitoring, wrapRoot } from './src/services/monitoring';

// Start crash/error monitoring before anything renders. No-op without a DSN.
initMonitoring();

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately. wrapRoot adds Sentry's error boundary
// when monitoring is enabled, and is a pass-through otherwise.
registerRootComponent(wrapRoot(App));
