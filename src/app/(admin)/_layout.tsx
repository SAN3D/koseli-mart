import { Stack } from 'expo-router';

export const unstable_settings = { initialRouteName: '(tabs)' };

// Admin area: four tabs (Dashboard, Orders, Products, More) and the screens opened from them.
// Only the admin role can open this area, after sign-in.
export default function AdminLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
