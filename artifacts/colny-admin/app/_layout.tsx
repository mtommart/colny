import React, { useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { setBaseUrl } from '@workspace/api-client-react';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from '@expo-google-fonts/inter';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

// The Expo bundle runs outside the shared web proxy, so it needs an absolute
// URL to reach the api-server. EXPO_PUBLIC_DOMAIN routes to the right
// artifact/service.
setBaseUrl(`https://${process.env.EXPO_PUBLIC_DOMAIN}`);

const queryClient = new QueryClient();

function RootLayoutNav() {
  return (
    <Stack screenOptions={{ headerBackTitle: 'Back' }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="flats" options={{ title: 'Flats & Units' }} />
      <Stack.Screen name="residents" options={{ title: 'Residents' }} />
      <Stack.Screen name="notices" options={{ title: 'Notices' }} />
      <Stack.Screen name="amenities" options={{ title: 'Amenities' }} />
      <Stack.Screen
        name="new-flat"
        options={{ presentation: 'formSheet', title: 'Add Flat' }}
      />
      <Stack.Screen
        name="new-resident"
        options={{ presentation: 'formSheet', title: 'Add Resident' }}
      />
      <Stack.Screen
        name="new-notice"
        options={{ presentation: 'formSheet', title: 'Post Notice' }}
      />
      <Stack.Screen
        name="new-amenity"
        options={{ presentation: 'formSheet', title: 'Add Amenity' }}
      />
      <Stack.Screen
        name="new-bill"
        options={{ presentation: 'formSheet', title: 'Create Bill' }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <GestureHandlerRootView>
            <KeyboardProvider>
              <RootLayoutNav />
            </KeyboardProvider>
          </GestureHandlerRootView>
        </QueryClientProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
