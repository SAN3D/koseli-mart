import { Tabs } from 'expo-router/js-tabs';

import { useTokens } from '@/components/ui/kit';

export const unstable_settings = { initialRouteName: 'dashboard' };

export default function AdminTabs() {
  const t = useTokens();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarIcon: () => null,
        tabBarActiveTintColor: t.primary,
        tabBarInactiveTintColor: t.textSecondary,
        tabBarStyle: { backgroundColor: t.backgroundElement, borderTopColor: t.border, height: 64, paddingTop: 12, paddingBottom: 8 },
        tabBarLabelStyle: { fontSize: 12 },
      }}>
      <Tabs.Screen name="dashboard" options={{ title: 'Dashboard' }} />
      <Tabs.Screen name="all-orders" options={{ title: 'Orders' }} />
      <Tabs.Screen name="products" options={{ title: 'Products' }} />
      <Tabs.Screen name="more" options={{ title: 'More' }} />
    </Tabs>
  );
}
