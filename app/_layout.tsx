// app/_layout.tsx
// ParlonsLocal — Navigation racine : Splash → Onboarding → App
// J-Crafters Studio — 2026

import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { COLORS } from '../constants/theme';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" backgroundColor={COLORS.primary} />
      <Stack screenOptions={{ headerShown: false }}>
        {/* Écran de démarrage */}
        <Stack.Screen name="splash" />

        {/* Onboarding 3 slides */}
        <Stack.Screen name="onboarding" />

        {/* Inscription */}
        <Stack.Screen name="register" />

        {/* Application principale avec tabs */}
        <Stack.Screen name="(tabs)" />
      </Stack>
    </>
  );
}
