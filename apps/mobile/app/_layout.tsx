import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { MobileStoreProvider } from '../src/lib/store-provider';
import { Colors } from '../src/theme';

export default function RootLayout() {
  return (
    <MobileStoreProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: Colors.white },
          headerTintColor: Colors.text,
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: Colors.bg },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)/login" options={{ title: 'Sign In' }} />
        <Stack.Screen
          name="(auth)/qualify"
          options={{ title: 'Buyer Qualification' }}
        />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="group/[id]" options={{ title: 'Group Detail' }} />
        <Stack.Screen
          name="group/[id]/offers"
          options={{ title: 'Compare Dealer Offers' }}
        />
        <Stack.Screen
          name="group/[id]/connect"
          options={{ title: 'Dealership Connected' }}
        />
      </Stack>
    </MobileStoreProvider>
  );
}
