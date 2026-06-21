import { Stack } from 'expo-router';

export default function ToolsLayout() {
  return (
    <Stack>
      <Stack.Screen name="interval-timer/index" options={{ title: 'Interval Timer' }} />
      <Stack.Screen name="interval-timer/editor" options={{ title: 'Edit Workout', presentation: 'modal' }} />
      <Stack.Screen name="interval-timer/library" options={{ title: 'Exercise Library' }} />
    </Stack>
  );
}
