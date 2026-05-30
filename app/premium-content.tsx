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
  ViewStyle,
  TextStyle,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING } from '../constants/theme';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../src/services/firebase';
import { ActivityIndicator } from 'react-native';

export interface PremiumContent {
  id: string;
  type: string;
  title: string;
  description: string;
  body: string;
  icon: string;
}

export default function PremiumContentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [content, setContent] = React.useState<PremiumContent | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchContent = async () => {
      if (!id) return;
      try {
        const docRef = doc(db, 'premium', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setContent({ id: docSnap.id, ...docSnap.data() } as PremiumContent);
        }
      } catch (error) {
        console.error("Erreur de chargement premium:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchContent();
  }, [id]);

  if (loading) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={[styles.footerText, { marginTop: 20 }]}>Chargement du contenu...</Text>
      </SafeAreaView>
    );
  }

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
  } as ViewStyle,
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingTop: 50,
    paddingBottom: SPACING.sm,
  } as ViewStyle,
  closeButton: {
    padding: SPACING.xs,
  } as ViewStyle,
  headerTitle: {
    ...FONTS.label,
    color: COLORS.primary,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
  } as TextStyle,
  container: {
    flex: 1,
  } as ViewStyle,
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  } as ViewStyle,
  heroSection: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  } as ViewStyle,
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
    ...SHADOWS.card,
  } as ViewStyle,
  icon: {
    fontSize: 50,
  } as TextStyle,
  title: {
    ...FONTS.screenTitle,
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  } as TextStyle,
  description: {
    ...FONTS.body,
    color: COLORS.textMuted,
    textAlign: 'center',
    paddingHorizontal: SPACING.lg,
  } as TextStyle,
  bodyCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    ...SHADOWS.card,
  } as ViewStyle,
  bodyText: {
    ...FONTS.body,
    color: COLORS.text,
    lineHeight: 26,
    fontSize: 16,
  } as TextStyle,
  footerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.xxl,
    gap: SPACING.sm,
    opacity: 0.6,
  } as ViewStyle,
  footerText: {
    ...FONTS.caption,
    color: COLORS.textMuted,
    fontStyle: 'italic',
  } as TextStyle,
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
  } as ViewStyle,
  errorText: {
    ...FONTS.screenTitle,
    marginBottom: SPACING.md,
  } as TextStyle,
  backButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.full,
  } as ViewStyle,
  backButtonText: {
    color: COLORS.white,
    fontWeight: 'bold',
  } as TextStyle,
});
