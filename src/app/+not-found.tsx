import { Redirect } from 'expo-router';

// A screen that is not open for the current sign-in (for example a page opened directly, or reloaded in the browser)
// goes back to the start. Signed out, that is the sign-in screen.
export default function NotFoundScreen() {
  return <Redirect href="/" />;
}
