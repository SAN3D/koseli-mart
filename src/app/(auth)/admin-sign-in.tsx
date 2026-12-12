import { Redirect } from 'expo-router';

// Owners and admins sign in on the same screen as staff. The account's role decides the area they open.
export default function AdminSignInRedirect() {
  return <Redirect href="/staff-sign-in" />;
}
