// app/_layout.tsx
// ParlonsLocal — Navigation racine : Splash → Onboarding → App
// J-Crafters Studio — 2026

import React, { useEffect } from 'react';
import { Stack, useSegments, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { LogBox } from 'react-native';

// Ignorer l'erreur non fatale d'Expo Go concernant les Push Notifications
LogBox.ignoreLogs(['expo-notifications: Android Push notifications']);

import { COLORS } from '../constants/theme';
import { UserProvider } from '../contexts/UserContext';

import { useUser } from '../contexts/UserContext';
import { ActivityIndicator, View } from 'react-native';
import { trackEvent } from '../src/services/firebase';

function AppNavigation() {
  const { loading } = useUser();
  const segments = useSegments();
  const pathname = usePathname();

  // ── Suivi automatique des écrans ──
  useEffect(() => {
    if (!loading) {
      const screenName = segments.join('/') || 'home';
      trackEvent('screen_view', {
        screen_name: screenName,
        full_path: pathname,
      });
      console.log(`[Analytics] Screen View: ${screenName}`);
    }
  }, [segments, pathname, loading]);

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={COLORS.white} />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* Écran de démarrage */}
      <Stack.Screen name="splash" />
      {/* Onboarding 3 slides */}
      <Stack.Screen name="onboarding" />
      {/* Inscription */}
      <Stack.Screen name="register" />
      {/* Connexion */}
      <Stack.Screen name="login" />
      {/* Vidéos */}
      <Stack.Screen name="videos" />
      {/* Leçon Interactive */}
      <Stack.Screen name="lesson" />
      {/* Paramètres */}
      <Stack.Screen name="settings" />
      {/* Application principale avec tabs */}
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <UserProvider>
      <StatusBar style="light" backgroundColor={COLORS.primary} />
      <AppNavigation />
    </UserProvider>
  );
}
