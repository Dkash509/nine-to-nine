import type { ComponentType } from 'react';
import * as Sentry from '@sentry/react-native';
import { APP_VARIANT, APP_VERSION } from '../config/env';

// Crash and error monitoring, gated entirely by EXPO_PUBLIC_SENTRY_DSN. With no
// DSN every function below is a no-op, so local and Expo Go runs are unaffected
// until you opt in. See docs/monitoring.md for the one-time Sentry setup.
const dsn = process.env.EXPO_PUBLIC_SENTRY_DSN ?? '';

export const isMonitoringEnabled = dsn.length > 0;

export function initMonitoring(): void {
  if (!isMonitoringEnabled) return;
  Sentry.init({
    dsn,
    environment: __DEV__ ? 'development' : 'production',
    release: APP_VERSION,
    // Light performance sampling; raise once you have real traffic to budget for.
    tracesSampleRate: 0.2,
    // Do not attach screenshots or view hierarchies; orders carry personal data.
    attachScreenshot: false,
  });
  // Every event is tagged with which of the three apps produced it.
  Sentry.setTag('appVariant', APP_VARIANT);
}

// Attribute errors to the signed-in user without storing personal data: id only.
export function setMonitoringUser(userId: string | null): void {
  if (!isMonitoringEnabled) return;
  Sentry.setUser(userId ? { id: userId } : null);
}

// Report a handled error with optional context. Use in catch blocks where a
// failure is swallowed for UX but should still be visible to us.
export function captureError(error: unknown, context?: Record<string, unknown>): void {
  if (!isMonitoringEnabled) return;
  Sentry.captureException(error, context ? { extra: context } : undefined);
}

// Wraps the root component so render errors and native crashes are captured.
// A pass-through when monitoring is disabled.
export function wrapRoot(RootComponent: ComponentType): ComponentType {
  if (!isMonitoringEnabled) return RootComponent;
  // The root component takes no props; cast across Sentry.wrap's loose signature.
  return Sentry.wrap(RootComponent as ComponentType<Record<string, unknown>>) as ComponentType;
}
