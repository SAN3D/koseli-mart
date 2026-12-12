import { Stack } from 'expo-router';

export const unstable_settings = { initialRouteName: 'index' };

// Admin side: overview, products and prices. Reached only through the admin sign-in.
export default function AdminLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
