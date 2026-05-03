// app/premium-content.tsx
// ParlonsLocal — Affichage des Contes et Recettes Premium
// J-Crafters Studio — 2026

import React from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Pressable,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { COLORS, FONTS, RADIUS, SHADOWS, SPACING } from '../constants/theme';
import { MOCK_PREMIUM } from '../src/mock/premium';

export default function PremiumContentScreen() {
  const { id } = useLocalSearchParams();
  const content = MOCK_PREMIUM.find(p => p.id === id);

  if (!content) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <Text style={styles.errorText}>Contenu introuvable</Text>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>Retour</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.closeButton}>
          <Ionicons name="close" size={28} color={COLORS.textMuted} />
        </Pressable>
        <Text style={styles.headerTitle}>{content.type}</Text>
        <View style={{ width: 40 }} /> 
      </View>

      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        <View style={styles.heroSection}>
          <View style={styles.iconCircle}>
            <Text style={styles.icon}>{content.icon}</Text>
          </View>
          <Text style={styles.title}>{content.title}</Text>
          <Text style={styles.description}>{content.description}</Text>
        </View>

        <View style={styles.bodyCard}>
          <Text style={styles.bodyText}>{content.body}</Text>
        </View>

        <View style={styles.footerInfo}>
          <Ionicons name="sparkles" size={20} color={COLORS.secondary} />
          <Text style={styles.footerText}>
            Contenu Premium ParlonsLocal
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingTop: 50,
    paddingBottom: SPACING.sm,
  },
  closeButton: {
    padding: SPACING.xs,
  },
  headerTitle: {
    ...FONTS.label,
    color: COLORS.primary,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  heroSection: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
    ...SHADOWS.card,
  },
  icon: {
    fontSize: 50,
  },
  title: {
    ...FONTS.screenTitle,
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  description: {
    ...FONTS.body,
    color: COLORS.textMuted,
    textAlign: 'center',
    paddingHorizontal: SPACING.lg,
  },
  bodyCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    ...SHADOWS.card,
  },
  bodyText: {
    ...FONTS.body,
    color: COLORS.text,
    lineHeight: 26,
    fontSize: 16,
  },
  footerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.xxl,
    gap: SPACING.sm,
    opacity: 0.6,
  },
  footerText: {
    ...FONTS.caption,
    color: COLORS.textMuted,
    fontStyle: 'italic',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
  },
  errorText: {
    ...FONTS.screenTitle,
    marginBottom: SPACING.md,
  },
  backButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.full,
  },
  backButtonText: {
    color: COLORS.white,
    fontWeight: 'bold',
  },
});
