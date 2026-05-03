import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { COLORS, FONTS, RADIUS, SHADOWS, SPACING } from '../../constants/theme';
import { useUser } from '../../contexts/UserContext';
import { MOCK_LESSONS, Lesson } from '../../src/mock/lessons';

export default function LessonsScreen() {
  const { tokens } = useUser();

  const renderLessonCard = ({ item }: { item: Lesson }) => (
    <Pressable 
      style={styles.lessonCard}
      onPress={() => router.push(`/lesson?id=${item.id}`)}
    >
      <View style={styles.cardLeft}>
        <View style={styles.iconContainer}>
          <Text style={styles.lessonIcon}>{item.icon}</Text>
        </View>
        <View style={styles.lessonInfo}>
          <Text style={styles.lessonCategory}>{item.category}</Text>
          <Text style={styles.lessonTitle}>{item.title}</Text>
          <View style={styles.lessonMeta}>
            <Text style={styles.metaText}>⏱ {item.durationMin} min</Text>
            <Text style={styles.metaText}> • </Text>
            <Text style={styles.metaText}>🪙 +{item.tokensReward}</Text>
          </View>
        </View>
      </View>
      <View style={styles.cardRight}>
        <Ionicons name="chevron-forward" size={24} color={COLORS.textMuted} />
      </View>
    </Pressable>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mes Leçons 📚</Text>
        <View style={styles.tokensChip}>
          <Text style={styles.tokensText}>🪙 {tokens}</Text>
        </View>
      </View>
      
      <View style={styles.introSection}>
        <Text style={styles.introText}>
          Débloquez du vocabulaire et gagnez des jetons en complétant ces leçons interactives !
        </Text>
      </View>

      <FlatList
        data={MOCK_LESSONS}
        renderItem={renderLessonCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    backgroundColor: COLORS.primary,
    paddingTop: 50, // Ajusté à 50
    paddingBottom: SPACING.lg,
    paddingHorizontal: SPACING.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    ...FONTS.screenTitle,
    color: COLORS.white,
  },
  tokensChip: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
  },
  tokensText: {
    ...FONTS.label,
    color: COLORS.white,
    fontWeight: 'bold',
  },
  introSection: {
    padding: SPACING.md,
    paddingBottom: 0,
  },
  introText: {
    ...FONTS.body,
    color: COLORS.textMuted,
  },
  listContainer: {
    padding: SPACING.md,
  },
  lessonCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.card,
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  lessonIcon: {
    fontSize: 28,
  },
  lessonInfo: {
    flex: 1,
  },
  lessonCategory: {
    ...FONTS.caption,
    color: COLORS.primary,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  lessonTitle: {
    ...FONTS.sectionTitle,
    color: COLORS.text,
    marginBottom: 4,
  },
  lessonMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    ...FONTS.caption,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  cardRight: {
    marginLeft: SPACING.sm,
  },
});
