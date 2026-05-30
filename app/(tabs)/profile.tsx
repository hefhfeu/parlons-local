import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, Alert } from 'react-native';
import { signOut } from 'firebase/auth';
import { auth } from '../../src/services/firebase';
import { router } from 'expo-router';

import {
  COLORS,
  FONTS,
  HEIGHTS,
  RADIUS,
  SHADOWS,
  SPACING,
} from '../../constants/theme';
import { useUser } from '../../contexts/UserContext';

const badges = [
  { key: 'b1', emoji: '🏆', label: 'Premier mot', unlocked: true },
  { key: 'b2', emoji: '🔥', label: '7 jours', unlocked: true },
  { key: 'b3', emoji: '📚', label: '100 mots', unlocked: true },
  { key: 'b4', emoji: '🌍', label: 'Ambassadeur', unlocked: false },
  { key: 'b5', emoji: '🎤', label: 'Orateur', unlocked: false },
  { key: 'b6', emoji: '👑', label: 'Maître Dioula', unlocked: false },
  { key: 'b7', emoji: '🤝', label: 'Ami culture', unlocked: false },
];

export default function ProfileScreen() {
  const { profile, tokens, masteredWordIds, streak, quizHistory } = useUser();

  const initial = profile.pseudo.charAt(0).toUpperCase();
  const wordsLearned = masteredWordIds.size;
  const quizCompleted = quizHistory.length;

  const levelThreshold = profile.level === 'Débutant' ? 100 : profile.level === 'Intermédiaire' ? 300 : 500;
  const progressPercent = Math.min(Math.round((wordsLearned / levelThreshold) * 100), 100);
  const nextLevel = profile.level === 'Débutant' ? 'Intermédiaire' : profile.level === 'Intermédiaire' ? 'Avancé' : 'Maître';

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.replace('/login');
    } catch (e) {
      Alert.alert("Erreur", "Une erreur est survenue lors de la déconnexion.");
    }
  };

  const stats = [
    { key: 'words', label: 'Mots appris', value: String(wordsLearned), icon: '📖' },
    { key: 'streak', label: 'Jours consécutifs', value: String(streak), icon: '🔥' },
    { key: 'quiz', label: 'Quiz complétés', value: String(quizCompleted), icon: '🎮' },
    { key: 'videos', label: 'Vidéos publiées', value: '0', icon: '🎥' },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarInitial}>{initial}</Text>
        </View>
        <Text style={styles.name}>{profile.pseudo}</Text>
        <View style={styles.levelBadge}>
          <Text style={styles.levelText}>{profile.level}</Text>
        </View>
      </View>

      <View style={styles.tokensCard}>
        <Text style={styles.tokensLabel}>Tes jetons culturels</Text>
        <Text style={styles.tokensAmount}>{tokens}</Text>
        <Text style={styles.tokensSubtext}>+2 par mot maîtrisé</Text>
      </View>

      <View style={styles.progressSection}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressLabel}>Progression vers {nextLevel}</Text>
          <Text style={styles.progressCount}>{wordsLearned} / {levelThreshold} mots</Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progressPercent}%` }]} />
        </View>
      </View>

      <View style={styles.statsGrid}>
        {stats.map((item) => (
          <View key={item.key} style={styles.statCard}>
            <Text style={styles.statValue}>
              {item.value} {item.icon}
            </Text>
            <Text style={styles.statLabel}>{item.label}</Text>
          </View>
        ))}
      </View>

      <View style={styles.badgesSection}>
        <Text style={styles.sectionTitle}>Badges</Text>
        <View style={styles.badgesGrid}>
          {badges.map((badge) => (
            <View
              key={badge.key}
              style={[
                styles.badgeCard,
                badge.unlocked ? styles.badgeUnlocked : styles.badgeLocked,
              ]}>
              <Text style={styles.badgeEmoji}>
                {badge.emoji} {!badge.unlocked ? '🔒' : ''}
              </Text>
              <Text
                style={[
                  styles.badgeLabel,
                  badge.unlocked ? styles.badgeLabelUnlocked : styles.badgeLabelLocked,
                ]}>
                {badge.label}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <Pressable 
        style={styles.settingsButton}
        onPress={() => router.push('/settings')}
      >
        <Text style={styles.settingsText}>⚙️ Paramètres</Text>
      </Pressable>

      <Pressable 
        style={styles.logoutButton}
        onPress={handleLogout}
      >
        <Text style={styles.logoutText}>Se déconnecter</Text>
      </Pressable>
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
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: SPACING.lg,
    paddingHorizontal: SPACING.md,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  avatarInitial: {
    ...FONTS.screenTitle,
    color: COLORS.white,
  },
  name: {
    ...FONTS.screenTitle,
    color: COLORS.white,
    marginBottom: SPACING.sm,
  },
  levelBadge: {
    backgroundColor: COLORS.secondary,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  levelText: {
    ...FONTS.label,
    color: COLORS.dark,
    fontWeight: '700',
  },
  tokensCard: {
    margin: SPACING.md,
    backgroundColor: COLORS.dark,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    ...SHADOWS.card,
  },
  tokensLabel: {
    ...FONTS.body,
    color: COLORS.textMuted,
    marginBottom: SPACING.xs,
  },
  tokensAmount: {
    ...FONTS.appTitle,
    color: COLORS.secondary,
    lineHeight: 44,
  },
  tokensSubtext: {
    ...FONTS.caption,
    color: COLORS.textMuted,
    marginTop: SPACING.xs,
  },
  progressSection: {
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.md,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
    gap: SPACING.sm,
  },
  progressLabel: {
    ...FONTS.body,
    color: COLORS.text,
    flex: 1,
  },
  progressCount: {
    ...FONTS.label,
    color: COLORS.textMuted,
  },
  progressTrack: {
    width: '100%',
    height: 10,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surface,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
  },
  statsGrid: {
    marginHorizontal: SPACING.md,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  statCard: {
    width: '47%',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    ...SHADOWS.card,
  },
  statValue: {
    ...FONTS.sectionTitle,
    color: COLORS.primary,
    marginBottom: SPACING.xs,
  },
  statLabel: {
    ...FONTS.caption,
    color: COLORS.textMuted,
  },
  badgesSection: {
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    ...FONTS.sectionTitle,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  badgesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  badgeCard: {
    width: '23%',
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.xs,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 84,
  },
  badgeUnlocked: {
    backgroundColor: COLORS.secondary,
  },
  badgeLocked: {
    backgroundColor: COLORS.surface,
    opacity: 0.5,
  },
  badgeEmoji: {
    fontSize: 18,
    marginBottom: SPACING.xs,
    textAlign: 'center',
  },
  badgeLabel: {
    ...FONTS.caption,
    textAlign: 'center',
  },
  badgeLabelUnlocked: {
    color: COLORS.white,
  },
  badgeLabelLocked: {
    color: COLORS.textMuted,
  },
  settingsButton: {
    height: HEIGHTS.button,
    marginHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
    backgroundColor: COLORS.white,
  },
  settingsText: {
    ...FONTS.body,
    color: COLORS.text,
    fontWeight: '600',
  },
  logoutButton: {
    height: HEIGHTS.button,
    marginHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.error,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
  },
  logoutText: {
    ...FONTS.body,
    color: COLORS.error,
    fontWeight: '600',
  },
});
