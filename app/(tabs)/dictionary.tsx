import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { COLORS, FONTS, RADIUS, SHADOWS, SPACING } from '../../constants/theme';
import { useUser } from '../../contexts/UserContext';
import { MOCK_CATEGORIES, ALL_MOCK_DATA, WordItem } from '../../src/mock/dictionary';
import { speak } from '../../utils/audio';

import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../../src/services/firebase';
import { ActivityIndicator } from 'react-native';

export default function DictionaryScreen() {
  const { tokens, masteredWordIds, markWordMastered, unmarkWordMastered, isWordMastered } = useUser();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('tous');
  const [words, setWords] = useState<WordItem[]>([]);
  const [loading, setLoading] = useState(true);

  // ── Chargement des mots depuis Firestore ──
  React.useEffect(() => {
    const fetchWords = async () => {
      try {
        const q = query(collection(db, 'dictionary'), orderBy('french', 'asc'));
        const querySnapshot = await getDocs(q);
        const fetchedWords = querySnapshot.docs.map(doc => ({
          ...doc.data(),
          id: doc.id
        })) as WordItem[];
        setWords(fetchedWords);
      } catch (error) {
        console.error("Erreur lors du chargement du dictionnaire:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchWords();
  }, []);

  const categories = useMemo(
    () => [{ key: 'tous', label: 'Tous', icon: '📚' }, ...MOCK_CATEGORIES],
    []
  );

  const filteredData = useMemo(() => {
    const queryStr = search.trim().toLowerCase();

    return words.filter((item) => {
      const matchesSearch =
        item.french.toLowerCase().includes(queryStr) ||
        item.dioula.toLowerCase().includes(queryStr);

      const matchesCategory =
        selectedCategory === 'tous' || item.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [search, selectedCategory, words]);

  const toggleMastered = (id: string) => {
    if (isWordMastered(id)) {
      unmarkWordMastered(id);
    } else {
      markWordMastered(id);
    }
  };

  const renderCategoryChip = (category: {
    key: string;
    label: string;
    icon: string;
  }) => {
    const active = selectedCategory === category.key;

    return (
      <Pressable
        key={category.key}
        onPress={() => setSelectedCategory(category.key)}
        style={[styles.categoryChip, active ? styles.categoryChipActive : styles.categoryChipInactive]}>
        <Text style={[styles.categoryChipText, active ? styles.categoryChipTextActive : styles.categoryChipTextInactive]}>
          {category.icon} {category.label}
        </Text>
      </Pressable>
    );
  };

  const renderWordCard = ({ item }: { item: WordItem }) => {
    const mastered = isWordMastered(item.id);

    return (
      <Pressable onPress={() => toggleMastered(item.id)} style={styles.wordCard}>
        <View
          style={[
            styles.wordSideBar,
            { backgroundColor: mastered ? COLORS.success : COLORS.primary },
          ]}
        />
        <View style={styles.wordContent}>
          <View style={styles.wordTopRow}>
            <View style={styles.wordFrenchContainer}>
              <Text style={styles.wordEmoji}>{item.emoji}</Text>
              <Text style={styles.wordFrench}>{item.french}</Text>
            </View>
            <Pressable onPress={() => speak(item.dioula)}>
              <Text style={styles.audioButton}>🔊</Text>
            </Pressable>
          </View>
          <Text style={styles.wordDioula}>{item.dioula}</Text>
          <Text style={styles.wordPhonetic}>{item.phonetic}</Text>
          {mastered ? (
            <View style={styles.masteredBadge}>
              <Text style={styles.masteredBadgeText}>✓ Maîtrisé</Text>
            </View>
          ) : null}
        </View>
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Dictionnaire</Text>
        <Text style={styles.headerSubtitle}>Français - Dioula</Text>
        <View style={styles.tokensChip}>
          <Text style={styles.tokensText}>🪙 {tokens}</Text>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="🔍 Chercher un mot..."
          placeholderTextColor={COLORS.textMuted}
          style={styles.searchInput}
        />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoriesRow}>
        {categories.map(renderCategoryChip)}
      </ScrollView>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Chargement du dictionnaire...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredData}
          keyExtractor={(item) => item.id}
          renderItem={renderWordCard}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>Aucun mot trouvé</Text>
            </View>
          }
        />
      )}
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
    paddingTop: 60,
    paddingBottom: SPACING.md,
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
  },
  headerTitle: {
    ...FONTS.screenTitle,
    color: COLORS.white,
    textAlign: 'center',
  },
  headerSubtitle: {
    ...FONTS.label,
    color: COLORS.white,
    opacity: 0.8,
    marginTop: SPACING.xs,
  },
  tokensChip: {
    marginTop: SPACING.sm,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderColor: 'rgba(255,255,255,0.35)',
    borderWidth: 1,
  },
  tokensText: {
    ...FONTS.body,
    color: COLORS.white,
    fontWeight: '700',
  },
  searchContainer: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
  },
  searchInput: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    color: COLORS.text,
  },
  categoriesRow: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    gap: SPACING.sm,
  },
  categoryChip: {
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  categoryChipActive: {
    backgroundColor: COLORS.primary,
  },
  categoryChipInactive: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  categoryChipText: {
    ...FONTS.label,
  },
  categoryChipTextActive: {
    color: COLORS.white,
  },
  categoryChipTextInactive: {
    color: COLORS.textMuted,
  },
  listContent: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.xl,
    gap: SPACING.md,
  },
  wordCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    ...SHADOWS.card,
  },
  wordSideBar: {
    width: 5,
  },
  wordContent: {
    flex: 1,
    padding: SPACING.md,
  },
  wordTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  wordFrenchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: SPACING.sm,
  },
  wordEmoji: {
    fontSize: 20,
    marginRight: SPACING.sm,
  },
  wordFrench: {
    ...FONTS.sectionTitle,
    color: COLORS.text,
    flex: 1,
  },
  audioButton: {
    color: COLORS.primary,
    fontSize: 18,
  },
  wordDioula: {
    ...FONTS.wordDioula,
    color: COLORS.primary,
    marginTop: SPACING.xs,
  },
  wordPhonetic: {
    ...FONTS.phonetic,
    color: COLORS.textMuted,
    marginTop: SPACING.xs,
  },
  masteredBadge: {
    alignSelf: 'flex-start',
    marginTop: SPACING.sm,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.success,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  masteredBadgeText: {
    ...FONTS.label,
    color: COLORS.white,
  },
  emptyContainer: {
    paddingVertical: SPACING.xl,
    alignItems: 'center',
  },
  emptyText: {
    ...FONTS.body,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.md,
  },
  loadingText: {
    ...FONTS.label,
    color: COLORS.textMuted,
  },
});
