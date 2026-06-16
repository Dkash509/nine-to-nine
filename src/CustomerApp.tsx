import React, { useState, useCallback, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator } from 'react-native';
import { colors } from './theme/theme';
import { useAuth } from './store/auth';
import { isSupabaseConfigured } from './config/env';
import { startNetworkMonitor } from './offline/network';
import { useSyncEngine } from './offline/syncEngine';
import { OfflineBanner, useBannerVisible, BANNER_BODY_HEIGHT } from './offline/OfflineBanner';

import { MenuScreen } from './screens/customer/MenuScreen';
import { ItemDetailScreen } from './screens/customer/ItemDetailScreen';
import { CartScreen } from './screens/customer/CartScreen';
import { CheckoutScreen } from './screens/customer/CheckoutScreen';
import { TrackingScreen } from './screens/customer/TrackingScreen';
import { OrdersScreen } from './screens/customer/OrdersScreen';
import { SettingsScreen, type InfoKind } from './screens/customer/SettingsScreen';
import { ProfileScreen } from './screens/customer/ProfileScreen';
import { AddressesScreen } from './screens/customer/AddressesScreen';
import { LocationPickerScreen } from './screens/customer/LocationPickerScreen';
import { AuthScreen } from './screens/customer/AuthScreen';
import { InfoScreen } from './screens/customer/InfoScreen';
import { FavoritesScreen } from './screens/customer/FavoritesScreen';
import { RewardsScreen } from './screens/customer/RewardsScreen';
import { PromotionsScreen } from './screens/customer/PromotionsScreen';
import { NotificationCenterScreen } from './screens/customer/NotificationCenterScreen';
import { PaymentProofScreen } from './screens/customer/PaymentProofScreen';
import type { PaymentMethod } from './store/types';

type CustomerView =
  | { name: 'menu' }
  | { name: 'item'; itemId: string }
  | { name: 'cart' }
  | { name: 'checkout' }
  | { name: 'tracking'; orderId: string }
  | { name: 'paymentProof'; orderId: string; method: PaymentMethod; amount: number }
  | { name: 'orders' }
  | { name: 'settings' }
  | { name: 'profile' }
  | { name: 'addresses' }
  | { name: 'locationPicker'; editId?: string }
  | { name: 'auth' }
  | { name: 'info'; kind: InfoKind }
  | { name: 'favorites' }
  | { name: 'rewards' }
  | { name: 'promotions' }
  | { name: 'notifications' };

export function CustomerApp() {
  const initAuth = useAuth((s) => s.init);
  const status = useAuth((s) => s.status);

  // Restore any persisted Supabase session on launch. No-op in local mode.
  useEffect(() => {
    initAuth();
  }, [initAuth]);

  // Connectivity monitor + outbox flush for the customer session.
  useEffect(() => startNetworkMonitor(), []);
  useSyncEngine();
  const bannerVisible = useBannerVisible();

  // When connected to Supabase, customers sign in (so orders, tracking, loyalty
  // follow their account). In local mode it is open guest browsing as before.
  let body: React.ReactNode;
  if (isSupabaseConfigured && status === 'unknown') {
    body = (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  } else if (isSupabaseConfigured && status === 'signedOut') {
    body = <AuthScreen forced onBack={() => undefined} />;
  } else {
    body = <CustomerNav />;
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <StatusBar style="dark" />
      <View style={{ flex: 1, paddingTop: bannerVisible ? BANNER_BODY_HEIGHT : 0 }}>{body}</View>
      <OfflineBanner />
    </View>
  );
}

function CustomerNav() {
  const [stack, setStack] = useState<CustomerView[]>([{ name: 'menu' }]);
  const view = stack[stack.length - 1];
  const push = useCallback((v: CustomerView) => setStack((s) => [...s, v]), []);
  const pop = useCallback(() => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s)), []);
  const reset = useCallback((v: CustomerView) => setStack([v]), []);

  switch (view.name) {
    case 'menu':
      return (
        <MenuScreen
          onOpenCart={() => push({ name: 'cart' })}
          onOpenItem={(id) => push({ name: 'item', itemId: id })}
          onOpenOrders={() => push({ name: 'orders' })}
          onOpenSettings={() => push({ name: 'settings' })}
          onOpenFavorites={() => push({ name: 'favorites' })}
          onOpenRewards={() => push({ name: 'rewards' })}
          onOpenNotifications={() => push({ name: 'notifications' })}
          onOpenPromotions={() => push({ name: 'promotions' })}
        />
      );
    case 'item':
      return (
        <ItemDetailScreen itemId={view.itemId} onBack={pop} onAdded={() => push({ name: 'cart' })} />
      );
    case 'cart':
      return <CartScreen onBack={pop} onCheckout={() => push({ name: 'checkout' })} onBrowse={pop} />;
    case 'checkout':
      return (
        <CheckoutScreen
          onBack={pop}
          onPlaced={(orderId) => reset({ name: 'tracking', orderId })}
          onPickLocation={() => push({ name: 'locationPicker' })}
        />
      );
    case 'tracking':
      return (
        <TrackingScreen
          orderId={view.orderId}
          onBack={() => reset({ name: 'menu' })}
          onUploadProof={(orderId, method, amount) =>
            push({ name: 'paymentProof', orderId, method, amount })
          }
        />
      );
    case 'paymentProof':
      return (
        <PaymentProofScreen
          orderId={view.orderId}
          method={view.method}
          amount={view.amount}
          onBack={pop}
        />
      );
    case 'orders':
      return (
        <OrdersScreen
          onBack={pop}
          onOpen={(id) => push({ name: 'tracking', orderId: id })}
          onReorder={() => push({ name: 'cart' })}
        />
      );
    case 'favorites':
      return <FavoritesScreen onBack={pop} onOpenItem={(id) => push({ name: 'item', itemId: id })} />;
    case 'rewards':
      return <RewardsScreen onBack={pop} />;
    case 'promotions':
      return <PromotionsScreen onBack={pop} />;
    case 'notifications':
      return <NotificationCenterScreen onBack={pop} />;
    case 'settings':
      return (
        <SettingsScreen
          onBack={pop}
          onOpenProfile={() => push({ name: 'profile' })}
          onOpenAddresses={() => push({ name: 'addresses' })}
          onOpenAuth={() => push({ name: 'auth' })}
          onOpenInfo={(kind) => push({ name: 'info', kind })}
        />
      );
    case 'profile':
      return <ProfileScreen onBack={pop} />;
    case 'addresses':
      return (
        <AddressesScreen
          onBack={pop}
          onAddOnMap={() => push({ name: 'locationPicker' })}
          onEdit={(id) => push({ name: 'locationPicker', editId: id })}
        />
      );
    case 'locationPicker':
      return <LocationPickerScreen onBack={pop} onSaved={pop} editId={view.editId} />;
    case 'auth':
      return <AuthScreen onBack={pop} />;
    case 'info':
      return <InfoScreen kind={view.kind} onBack={pop} />;
  }
}
