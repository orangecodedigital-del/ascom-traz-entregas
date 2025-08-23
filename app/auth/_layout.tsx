import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="driver-signup" />
      <Stack.Screen name="client-signup" />
      <Stack.Screen name="login" />
    </Stack>
  );
}