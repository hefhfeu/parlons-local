import React, { useEffect, useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { COLORS, FONTS, RADIUS, SHADOWS, SPACING } from '../../constants/theme';
import { useUser } from '../../contexts/UserContext';
import { speak } from '../../utils/audio';
import { collection, getDocs, limit, query } from 'firebase/firestore';
import { db } from '../../src/services/firebase';

function getDioulaGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'I ni sogoma';
  if (hour <= 18) return 'I ni tile';
  return 'I ni wula';
}

export default function HomeScreen() {
  const { profile, tokens, dailyWordsLearned, dailyWordsGoal } = useUser();
  const [wordOfDay, setWordOfDay] = useState<any>(null);

  useEffect(() => {
    const fetchWordOfDay = async () => {
      try {
        const q = query(collection(db, 'dictionary'), limit(20));
        const snap = await getDocs(q);
        if (!snap.empty) {
          const randomIndex = Math.floor(Math.random() * snap.docs.length);
          setWordOfDay({ id: snap.docs[randomIndex].id, ...snap.docs[randomIndex].data() });
        }
      } catch (e) {
        console.error("Erreur mot du jour:", e);
      }
    };
    fetchWordOfDay();
  }, []);

  const greeting = useMemo(() => getDioulaGreeting(), []);
  const initial = profile.pseudo.charAt(0).toUpperCase();
  const progressPercent = Math.round((dailyWordsLearned / dailyWordsGoal) * 100);

  const modules = [
    { key: 'dictionary', title: 'Dictionnaire', icon: '📖', action: 'Explorer', color: COLORS.primary, route: '/dictionary' },
    { key: 'games', title: 'Jeux', icon: '🎮', action: 'Jouer', color: COLORS.secondary, route: '/games' },
    { key: 'videos', title: 'Vidéos', icon: '🎥', action: 'Découvrir', color: COLORS.success, route: '/videos' },
    { key: 'lessons', title: 'Leçons', icon: '📚', action: 'Apprendre', color: COLORS.primary, route: '/lessons' },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.avatar}>
            <Image 
              source={require('../../assets/images/logo-p1.jpeg')} 
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>
          <View>
            <Text style={styles.headerTitle}>Bonjour, {profile.pseudo.split(' ')[0]} 👋</Text>
            <Text style={styles.headerSubtitle}>{greeting}</Text>
          </View>
        </View>

        <View style={styles.tokensChip}>
          <Text style={styles.tokensText}>🪙 {tokens}</Text>
        </View>
      </View>

      <View style={styles.wordCard}>
        <Text style={styles.wordLabel}>MOT DU JOUR</Text>
        <Text style={styles.wordDioula}>{wordOfDay?.dioula ?? 'I ni sogoma'}</Text>
        <Text style={styles.wordFrench}>{wordOfDay?.french ?? 'Bonjour (matin)'}</Text>
        <Text style={styles.wordPhonetic}>{wordOfDay?.phonetic ?? 'i-ni-so-go-ma'}</Text>
        <Pressable 
          style={styles.listenButton}
          onPress={() => speak(wordOfDay?.dioula || 'I ni sogoma')}
        >
          <Text style={styles.listenButtonText}>🔊 Écouter</Text>
        </Pressable>
      </View>

      <View style={styles.progressSection}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressTitle}>Progression du jour</Text>
          <Text style={styles.progressCount}>{dailyWordsLearned}/{dailyWordsGoal} mots</Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progressPercent}%` }]} />
        </View>
      </View>

      {/* ── Section Classement ── */}
      <Pressable 
        style={styles.leaderboardPreview}
        onPress={() => router.push('/leaderboard' as any)}
      >
        <View style={styles.leaderboardLeft}>
          <View style={styles.trophyCircle}>
            <Text style={styles.trophyEmoji}>🏆</Text>
          </View>
          <View>
            <Text style={styles.leaderboardTitle}>Classement Mondial</Text>
            <Text style={styles.leaderboardSubtitle}>Voir qui sont les meilleurs apprenants</Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={20} color={COLORS.primary} />
      </Pressable>

      <View style={styles.modulesGrid}>
        {modules.map((module) => (
          <View key={module.key} style={styles.moduleCard}>
            <View style={styles.moduleIconCircle}>
              <Text style={styles.moduleIcon}>{module.icon}</Text>
            </View>
            <Text style={styles.moduleTitle}>{module.title}</Text>
            <Pressable
              onPress={() => {
                if (module.route) router.push(module.route as any);
              }}
              style={[styles.moduleButton, { backgroundColor: module.color }]}>
              <Text style={styles.moduleButtonText}>{module.action}</Text>
            </Pressable>
          </View>
        ))}
      </View>

      <View style={styles.proverbCard}>
        <Text style={styles.proverbLabel}>PROVERBE DU JOUR</Text>
        <Text style={styles.proverbText}>{"Kalan ka nyi — Apprendre, c'est bien"}</Text>
        <Text style={styles.proverbSubtext}>Proverbe Malinké</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    paddingBottom: SPACING.xl,
  },
  header: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    paddingTop: 60,
    paddingBottom: SPACING.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  logoImage: {
    width: '80%',
    height: '80%',
  },
  headerTitle: {
    ...FONTS.screenTitle,
    color: COLORS.white,
  },
  headerSubtitle: {
    ...FONTS.body,
    color: COLORS.white,
  },
  tokensChip: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  tokensText: {
    ...FONTS.body,
    color: COLORS.white,
    fontWeight: '700',
  },
  wordCard: {
    backgroundColor: COLORS.dark,
    borderRadius: RADIUS.lg,
    margin: SPACING.md,
    padding: SPACING.md,
    ...SHADOWS.card,
  },
  wordLabel: {
    ...FONTS.caption,
    color: COLORS.textMuted,
    marginBottom: SPACING.xs,
    letterSpacing: 0.6,
  },
  wordDioula: {
    ...FONTS.wordDioula,
    color: COLORS.secondary,
    marginBottom: SPACING.xs,
  },
  wordFrench: {
    ...FONTS.body,
    color: COLORS.white,
    marginBottom: SPACING.xs,
  },
  wordPhonetic: {
    ...FONTS.phonetic,
    color: COLORS.textMuted,
    marginBottom: SPACING.sm,
  },
  listenButton: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  listenButtonText: {
    ...FONTS.label,
    color: COLORS.white,
  },
  progressSection: {
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.md,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  progressTitle: {
    ...FONTS.body,
    color: COLORS.text,
  },
  progressCount: {
    ...FONTS.body,
    color: COLORS.textMuted,
  },
  progressTrack: {
    height: 10,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surface,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
  },
  leaderboardPreview: {
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.lg,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...SHADOWS.card,
    borderWidth: 1,
    borderColor: 'rgba(192, 98, 47, 0.15)',
  },
  leaderboardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  trophyCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(192, 98, 47, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  trophyEmoji: {
    fontSize: 24,
  },
  leaderboardTitle: {
    ...FONTS.label,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  leaderboardSubtitle: {
    ...FONTS.caption,
    color: COLORS.textMuted,
  },
  modulesGrid: {
    marginHorizontal: SPACING.md,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  moduleCard: {
    width: '47%',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
    ...SHADOWS.card,
  },
  moduleIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  moduleIcon: {
    fontSize: 24,
  },
  moduleTitle: {
    ...FONTS.sectionTitle,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  moduleButton: {
    width: '100%',
    borderRadius: RADIUS.full,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
  },
  moduleButtonText: {
    ...FONTS.label,
    color: COLORS.white,
    fontWeight: '700',
  },
  proverbCard: {
    margin: SPACING.md,
    marginTop: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
  },
  proverbLabel: {
    ...FONTS.label,
    color: COLORS.primary,
    marginBottom: SPACING.xs,
    fontWeight: '700',
  },
  proverbText: {
    ...FONTS.body,
    fontStyle: 'italic',
    fontFamily: 'Georgia',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  proverbSubtext: {
    ...FONTS.caption,
    color: COLORS.textMuted,
  },
});