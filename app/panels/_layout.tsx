import { Stack } from 'expo-router';

export default function PanelsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="admin" />
      <Stack.Screen name="driver" />
      <Stack.Screen name="client" />
    </Stack>
  );
}