import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING } from '../../constants/theme';

interface Lesson {
  id: string;
  title: string;
  description: string;
  status: 'Gratuit' | '10 jetons';
}

const MOCK_LESSONS: Lesson[] = [
  { id: '1', title: '1. Introduction', description: 'Les bases du Dioula', status: 'Gratuit' },
  { id: '2', title: '2. Salutations', description: 'Apprendre à saluer', status: 'Gratuit' },
  { id: '3', title: '3. La Famille', description: 'Les membres de la famille', status: '10 jetons' },
];

export default function LessonsScreen() {
  const renderLessonCard = ({ item }: { item: Lesson }) => (
    <Pressable style={styles.lessonCard}>
      <View style={styles.cardHeader}>
        <Text style={styles.lessonTitle}>{item.title}</Text>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: item.status === 'Gratuit' ? COLORS.success : COLORS.secondary },
          ]}
        >
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>
      <Text style={styles.lessonDescription}>{item.description}</Text>
    </Pressable>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mes Leçons</Text>
      </View>
      <FlatList
        data={MOCK_LESSONS}
        renderItem={renderLessonCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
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
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.lg,
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
  },
  headerTitle: {
    ...FONTS.screenTitle,
    color: COLORS.white,
  },
  listContainer: {
    padding: SPACING.md,
  },
  lessonCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    // Utilisation explicite des ombres pour éviter tout problème de spread
    shadowColor: '#1A0A00',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  lessonTitle: {
    ...FONTS.sectionTitle,
    color: COLORS.text,
  },
  statusBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  statusText: {
    ...FONTS.caption,
    color: COLORS.white,
    fontWeight: '700',
  },
  lessonDescription: {
    ...FONTS.body,
    color: COLORS.textMuted,
  },
});
