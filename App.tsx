import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { isStaffApp, isRiderApp } from './src/config/env';
import { CustomerApp } from './src/CustomerApp';
import { StaffApp } from './src/staff/StaffApp';
import { RiderApp } from './src/rider/RiderApp';

// One codebase, three apps. EXPO_PUBLIC_APP_VARIANT=staff | rider selects the
// staff or rider app; anything else loads the customer app.
export default function App() {
  return (
    <SafeAreaProvider>
      {isStaffApp ? <StaffApp /> : isRiderApp ? <RiderApp /> : <CustomerApp />}
    </SafeAreaProvider>
  );
}
