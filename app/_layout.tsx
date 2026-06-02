import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import { useForkdStore } from '../src/store';

export default function RootLayout() {
  const loadFromStorage = useForkdStore((s) => s.loadFromStorage);
  const setUser = useForkdStore((s) => s.setUser);

  useEffect(() => {
    loadFromStorage();
    setUser({
      id: 'local-user',
      email: 'user@forkd.app',
      name: 'Chef',
      username: 'chef',
      fitnessGoal: 'maintenance',
      dietRestrictions: [],
      cuisinePrefs: [],
      streak: 0,
      savings: 0,
      xp: 0,
      level: 1,
      isPremium: false,
      swipesToday: 0,
    });
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#0F0F0F' } }}>
        <Stack.Screen name="(tabs)" />
      </Stack>
    </GestureHandlerRootView>
  );
}
