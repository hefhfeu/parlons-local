// app/_layout.tsx
// ParlonsLocal — Navigation racine : Splash → Onboarding → App
// J-Crafters Studio — 2026

import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { COLORS } from '../constants/theme';
import { UserProvider } from '../contexts/UserContext';

export default function RootLayout() {
  return (
    <UserProvider>
      <StatusBar style="light" backgroundColor={COLORS.primary} />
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

        {/* Application principale avec tabs */}
        <Stack.Screen name="(tabs)" />
      </Stack>
    </UserProvider>
  );
}
