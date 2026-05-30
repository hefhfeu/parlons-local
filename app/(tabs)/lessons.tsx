import React from 'react';
import { Alert, FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { COLORS, FONTS, RADIUS, SHADOWS, SPACING } from '../../constants/theme';
import { useUser } from '../../contexts/UserContext';
import { Lesson } from '../../src/mock/lessons';
import { PremiumContent } from '../../src/mock/premium';

import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../../src/services/firebase';
import { ActivityIndicator } from 'react-native';

export default function LessonsScreen() {
  const { 
    tokens, 
    hearts, 
    unlockedLessons, 
    unlockedPremium,
    unlockLesson, 
    buyPremium,
    spendTokens 
  } = useUser();

  const [lessons, setLessons] = React.useState<Lesson[]>([]);
  const [premium, setPremium] = React.useState<PremiumContent[]>([]);
  const [loading, setLoading] = React.useState(true);

  // ── Chargement des données Firestore ──
  React.useEffect(() => {
    const fetchData = async () => {
      try {
        // 1. Charger les Leçons
        const lessonsRef = collection(db, 'lessons');
        const lessonsSnap = await getDocs(lessonsRef);
        const lessonsData = lessonsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Lesson));
        setLessons(lessonsData);

        // 2. Charger le Premium
        const premiumRef = collection(db, 'premium');
        const premiumSnap = await getDocs(premiumRef);
        const premiumData = premiumSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as PremiumContent));
        setPremium(premiumData);
      } catch (error) {
        console.error("Erreur de chargement des leçons:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const renderLessonCard = ({ item, index }: { item: Lesson, index: number }) => {
    // Une leçon est bloquée si elle n'est pas dans unlockedLessons ET que ce n'est pas la première
    const isLocked = index > 0 && !unlockedLessons.includes(item.id);
    const canPlay = hearts > 0 && !isLocked;

    const handlePress = () => {
      if (isLocked) {
        if (tokens >= 50) {
          Alert.alert(
            "Débloquer la leçon",
            `Voulez-vous dépenser 50 jetons pour débloquer "${item.title}" ?`,
            [
              { text: "Annuler", style: "cancel" },
              { text: "Débloquer", onPress: () => unlockLesson(item.id) }
            ]
          );
        } else {
          Alert.alert("Jetons insuffisants", "Il vous faut 50 jetons pour débloquer cette leçon.");
        }
        return;
      }

      if (hearts > 0) {
        router.push(`/lesson?id=${item.id}`);
      }
    };

    return (
      <Pressable 
        style={[
          styles.lessonCard, 
          (!canPlay) && { opacity: 0.6 }
        ]}
        onPress={handlePress}
      >
        <View style={styles.cardLeft}>
          <View style={[styles.iconContainer, isLocked && { backgroundColor: COLORS.surface }]}>
            <Text style={styles.lessonIcon}>{isLocked ? '🔒' : item.icon}</Text>
          </View>
          <View style={styles.lessonInfo}>
            <Text style={styles.lessonCategory}>{isLocked ? 'Contenu Verrouillé' : item.category}</Text>
            <Text style={styles.lessonTitle}>{item.title}</Text>
            {!isLocked && (
              <View style={styles.lessonMeta}>
                <Text style={styles.metaText}>⏱ {item.durationMin} min</Text>
                <Text style={styles.metaText}> • </Text>
                <Text style={styles.metaText}>🪙 +{item.tokensReward}</Text>
              </View>
            )}
          </View>
        </View>
        <View style={styles.cardRight}>
          {isLocked ? (
            <View style={styles.lockBadge}>
              <Text style={styles.lockBadgeText}>50 🪙</Text>
            </View>
          ) : (
            <Ionicons name="chevron-forward" size={24} color={COLORS.textMuted} />
          )}
        </View>
      </Pressable>
    );
  };

  const handleBuyPremium = (item: PremiumContent) => {
    if (unlockedPremium.includes(item.id)) {
      router.push(`/premium-content?id=${item.id}`);
      return;
    }

    if (tokens >= item.cost) {
      Alert.alert(
        "Achat Premium 🌟",
        `Voulez-vous dépenser ${item.cost} jetons pour débloquer "${item.title}" ?`,
        [
          { text: "Annuler", style: "cancel" },
          { 
            text: "Débloquer", 
            onPress: () => {
              if (buyPremium(item.id, item.cost)) {
                // Optionnel : rediriger immédiatement après l'achat
                // router.push(`/premium-content?id=${item.id}`);
              }
            } 
          }
        ]
      );
    } else {
      Alert.alert("Jetons insuffisants", `Il vous faut ${item.cost} jetons pour ce contenu premium.`);
    }
  };

  const renderPremiumSection = () => (
    <View style={styles.premiumContainer}>
      <Text style={styles.premiumSectionTitle}>Culture & Traditions 🌟</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.premiumScroll}>
        {premium.map((item) => {
          const isBought = unlockedPremium.includes(item.id);
          return (
            <Pressable 
              key={item.id} 
              style={styles.premiumCard}
              onPress={() => handleBuyPremium(item)}
            >
              <View style={styles.premiumIconBox}>
                <Text style={styles.premiumIcon}>{item.icon}</Text>
                {!isBought && <View style={styles.lockOverlay}><Text>🔒</Text></View>}
              </View>
              <Text style={styles.premiumTitle}>{item.title}</Text>
              <View style={[styles.premiumBadge, isBought && { backgroundColor: COLORS.success }]}>
                <Text style={styles.premiumBadgeText}>{isBought ? 'OUVERT' : `${item.cost} 🪙`}</Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mes Leçons 📚</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <View style={styles.tokensChip}>
            <Text style={styles.tokensText}>❤️ {hearts}</Text>
          </View>
          <View style={styles.tokensChip}>
            <Text style={styles.tokensText}>🪙 {tokens}</Text>
          </View>
        </View>
      </View>
      
      <View style={styles.introSection}>
        <Text style={styles.introText}>
          Débloquez du vocabulaire et gagnez des jetons en complétant ces leçons interactives !
        </Text>
      </View>

      <FlatList
        data={lessons}
        renderItem={({ item, index }) => renderLessonCard({ item, index })}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          loading ? (
            <ActivityIndicator size="large" color={COLORS.white} style={{ marginVertical: SPACING.xl }} />
          ) : hearts === 0 ? (
            <View style={styles.blockCard}>
              <Text style={styles.blockIcon}>💔</Text>
              <Text style={styles.blockTitle}>Plus de vies !</Text>
              <Text style={styles.blockText}>Attendez 30 min ou rechargez vos cœurs pour continuer à apprendre.</Text>
            </View>
          ) : null
        }
        ListFooterComponent={!loading ? renderPremiumSection : null}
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
  blockCard: {
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    marginBottom: SPACING.lg,
    borderWidth: 2,
    borderColor: COLORS.primary,
    borderStyle: 'dashed',
  },
  blockIcon: {
    fontSize: 40,
    marginBottom: SPACING.sm,
  },
  blockTitle: {
    ...FONTS.sectionTitle,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  blockText: {
    ...FONTS.body,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  lockBadge: {
    backgroundColor: COLORS.secondary,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADIUS.md,
  },
  lockBadgeText: {
    ...FONTS.caption,
    color: COLORS.white,
    fontWeight: 'bold',
  },
  premiumContainer: {
    marginTop: SPACING.lg,
    marginBottom: SPACING.xxl,
  },
  premiumSectionTitle: {
    ...FONTS.sectionTitle,
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  premiumScroll: {
    gap: SPACING.md,
    paddingRight: SPACING.md,
  },
  premiumCard: {
    width: 160,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
    ...SHADOWS.card,
  },
  premiumIconBox: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  premiumIcon: {
    fontSize: 32,
  },
  premiumTitle: {
    ...FONTS.label,
    fontWeight: 'bold',
    textAlign: 'center',
    height: 40,
    color: COLORS.text,
  },
  premiumBadge: {
    marginTop: SPACING.sm,
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  premiumBadgeText: {
    ...FONTS.caption,
    color: COLORS.white,
    fontWeight: 'bold',
  },
  lockOverlay: {
    position: 'absolute',
    right: -5,
    top: -5,
    backgroundColor: COLORS.white,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.card,
  },
});
