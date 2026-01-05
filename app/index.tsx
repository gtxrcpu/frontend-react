import { Redirect } from 'expo-router';

export default function Index() {
  // Redirect to tabs (new entry point)
  return <Redirect href="/(tabs)" />;
}
