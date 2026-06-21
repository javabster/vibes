import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';

export default function RootLayout() {
  const scheme = useColorScheme();
  return (
    <>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: scheme === 'dark' ? '#111' : '#fff' },
          headerTintColor: scheme === 'dark' ? '#fff' : '#000',
          contentStyle: { backgroundColor: scheme === 'dark' ? '#000' : '#f6f6f6' },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Vibes' }} />
        <Stack.Screen name="tools" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}
