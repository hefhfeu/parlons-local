// app/(tabs)/_layout.tsx
// ParlonsLocal — Navigation Tabs avec icônes emoji & couleurs theme.js
// J-Crafters Studio — 2026

import { Tabs } from 'expo-router';
import React from 'react';
import { Platform, Text, View } from 'react-native';

import { COLORS, HEIGHTS, FONTS } from '../../constants/theme';

// Composant icône emoji encapsulé pour un rendu propre
function TabIcon({
  emoji,
  focused,
  label,
}: {
  emoji: string;
  focused: boolean;
  label: string;
}) {
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Text
        style={{
          fontSize: focused ? 24 : 22,
          opacity: focused ? 1 : 0.6,
          // Légère mise à l'échelle pour l'état actif
          transform: [{ scale: focused ? 1.1 : 1 }],
        }}
      >
        {emoji}
      </Text>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,     // Terracotta actif
        tabBarInactiveTintColor: COLORS.textMuted,  // Gris doux inactif
        tabBarStyle: {
          backgroundColor: COLORS.white,
          borderTopColor: COLORS.border,
          borderTopWidth: 1,
          height: HEIGHTS.tabBar + (Platform.OS === 'ios' ? 32 : 24),
          paddingBottom: Platform.OS === 'ios' ? 32 : 24,
          paddingTop: 10,
          // Ombre légère au-dessus de la tab bar
          shadowColor: COLORS.dark,
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.06,
          shadowRadius: 8,
          elevation: 8,
        },
        tabBarLabelStyle: {
          ...FONTS.label,
          marginTop: 2,
        },
        // Pas de fond de tab actif (ripple Android désactivé visuellement)
        tabBarItemStyle: {
          paddingVertical: 4,
        },
      }}
    >
      {/* ── Accueil ── */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Accueil',
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="🏠" focused={focused} label="Accueil" />
          ),
        }}
      />

      {/* ── Dictionnaire ── */}
      <Tabs.Screen
        name="dictionary"
        options={{
          title: 'Dico',
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="📖" focused={focused} label="Dico" />
          ),
        }}
      />

      {/* ── Jeux / Quiz ── */}
      <Tabs.Screen
        name="games"
        options={{
          title: 'Jeux',
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="🎮" focused={focused} label="Jeux" />
          ),
        }}
      />

      {/* ── Leçons ── */}
      <Tabs.Screen
        name="lessons"
        options={{
          title: 'Leçons',
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="📚" focused={focused} label="Leçons" />
          ),
        }}
      />

      {/* ── Profil ── */}
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profil',
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="👤" focused={focused} label="Profil" />
          ),
        }}
      />
    </Tabs>
  );
}
