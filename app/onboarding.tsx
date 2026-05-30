import React, { useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { router } from 'expo-router';

import { COLORS, FONTS, HEIGHTS, RADIUS, SPACING } from '../constants/theme';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import { db } from '../src/services/firebase';

const { width } = Dimensions.get('window');

const slides = [
  {
    key: 'slide-1',
    title: 'Apprends le Dioula',
    subtitle: "Des centaines de mots tirés d'un dictionnaire officiel Français-Bambara",
  },
  {
    key: 'slide-2',
    title: 'Joue et progresse',
    subtitle: 'Gagne des jetons culturels en répondant aux quiz',
  },
  {
    key: 'slide-3',
    title: 'Rejoins la communauté',
    subtitle: 'Partage des vidéos culturelles et grandis ensemble',
  },
];

export default function OnboardingScreen() {
  const listRef = useRef<FlatList<(typeof slides)[number]>>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [salutations, setSalutations] = useState<{ french: string, dioula: string }[]>([]);

  React.useEffect(() => {
    const fetchSalutations = async () => {
      try {
        const q = query(collection(db, 'dictionary'), where('category', '==', 'salutations'), limit(3));
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map(doc => doc.data() as { french: string, dioula: string });
        if (data.length > 0) {
          setSalutations(data);
        }
      } catch (error) {
        console.error("Failed to load salutations:", error);
      }
    };
    fetchSalutations();
  }, []);

  const goToNext = () => {
    if (currentIndex < slides.length - 1) {
      listRef.current?.scrollToIndex({ index: currentIndex + 1, animated: true });
      return;
    }
    router.replace('/register');
  };

  const renderSlideOne = () => {
    const words = salutations.length === 3 ? salutations : [
      {
        french: 'Bonjour matin',
        dioula: 'I ni sogoma',
      },
      {
        french: 'Bonjour journée',
        dioula: 'I ni tile',
      },
      {
        french: 'Bonsoir',
        dioula: 'I ni wula',
      },
    ];

    return (
      <View style={styles.sectionContainer}>
        {words.map((word) => (
          <View key={word.french} style={styles.wordCard}>
            <Text style={styles.wordFrench}>{word.french}</Text>
            <Text style={styles.wordArrow}> </Text>
            <Text style={styles.wordDioula}>{word.dioula}</Text>
          </View>
        ))}
      </View>
    );
  };

  const renderSlideTwo = () => (
    <View style={styles.sectionContainer}>
      <View style={styles.badgesGrid}>
        <View style={[styles.badgeCard, styles.goldBadge]}>
          <Text style={styles.badgeEmoji}>🏆</Text>
          <Text style={styles.badgeLabel}>Premier mot</Text>
        </View>
        <View style={[styles.badgeCard, styles.orangeBadge]}>
          <Text style={styles.badgeEmoji}>🔥</Text>
          <Text style={styles.badgeLabel}>7 jours</Text>
        </View>
        <View style={[styles.badgeCard, styles.orangeBadge]}>
          <Text style={styles.badgeEmoji}>📚</Text>
          <Text style={styles.badgeLabel}>100 mots</Text>
        </View>
        <View style={[styles.badgeCard, styles.grayBadge]}>
          <Text style={styles.badgeEmoji}>👑</Text>
          <Text style={styles.badgeLabel}>Maître Dioula</Text>
        </View>
      </View>
      <View style={styles.tokensChip}>
        <Text style={styles.tokensText}>🪙 120 jetons culturels</Text>
      </View>
    </View>
  );

  const renderSlideThree = () => (
    <View style={styles.sectionContainer}>
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>2 400+</Text>
          <Text style={styles.statLabel}>Apprenants</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>480+</Text>
          <Text style={styles.statLabel}>Vidéos</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>4 803</Text>
          <Text style={styles.statLabel}>Mots</Text>
        </View>
      </View>
      <Pressable style={styles.ctaButton} onPress={() => router.replace('/register')}>
        <Text style={styles.ctaText}>Commencer l'aventure</Text>
      </Pressable>
      <Pressable onPress={() => router.replace('/login')}>
        <Text style={styles.loginText}>{"J'ai déjà un compte ? Se connecter"}</Text>
      </Pressable>
    </View>
  );

  const renderSlide = ({ item, index }: { item: (typeof slides)[number]; index: number }) => (
    <View style={styles.slide}>
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.subtitle}>{item.subtitle}</Text>

      {index === 0 && renderSlideOne()}
      {index === 1 && renderSlideTwo()}
      {index === 2 && renderSlideThree()}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Pressable style={styles.skipButton} onPress={() => router.replace('/register')}>
        <Text style={styles.skipText}>Passer</Text>
      </Pressable>

      <FlatList
        ref={listRef}
        data={slides}
        keyExtractor={(item) => item.key}
        renderItem={renderSlide}
        horizontal
        pagingEnabled
        scrollEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(event) => {
          const newIndex = Math.round(event.nativeEvent.contentOffset.x / width);
          setCurrentIndex(newIndex);
        }}
      />

      <View style={styles.bottomArea}>
        <View style={styles.dotsContainer}>
          {slides.map((slide, index) => (
            <View
              key={slide.key}
              style={[styles.dot, currentIndex === index ? styles.dotActive : styles.dotInactive]}
            />
          ))}
        </View>

        {currentIndex < slides.length - 1 && (
          <Pressable style={styles.nextButton} onPress={goToNext}>
            <Text style={styles.nextText}>Suivant</Text>
          </Pressable>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  } as ViewStyle,
  skipButton: {
    alignSelf: 'flex-end',
    marginTop: SPACING.md,
    marginRight: SPACING.md,
    backgroundColor: COLORS.surfaceLight,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
  } as ViewStyle,
  skipText: {
    ...FONTS.label,
    color: COLORS.textMuted,
  } as TextStyle,
  slide: {
    width,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    alignItems: 'center',
  } as ViewStyle,
  title: {
    ...FONTS.screenTitle,
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  } as TextStyle,
  subtitle: {
    ...FONTS.body,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginBottom: SPACING.lg,
    maxWidth: 320,
  } as TextStyle,
  sectionContainer: {
    width: '100%',
    alignItems: 'center',
    gap: SPACING.md,
  } as ViewStyle,
  wordCard: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  } as ViewStyle,
  wordFrench: {
    ...FONTS.body,
    color: COLORS.text,
    fontWeight: '600',
  } as TextStyle,
  wordArrow: {
    ...FONTS.body,
    color: COLORS.textMuted,
  } as TextStyle,
  wordDioula: {
    ...FONTS.wordDioula,
    color: COLORS.primary,
    fontSize: 16,
  } as TextStyle,
  badgesGrid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  } as ViewStyle,
  badgeCard: {
    width: '48%',
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
  } as ViewStyle,
  goldBadge: {
    backgroundColor: COLORS.secondary,
  } as ViewStyle,
  orangeBadge: {
    backgroundColor: '#E28C3D',
  } as ViewStyle,
  grayBadge: {
    backgroundColor: COLORS.textLight,
    opacity: 0.5,
  } as ViewStyle,
  badgeEmoji: {
    fontSize: 24,
    marginBottom: SPACING.xs,
  } as TextStyle,
  badgeLabel: {
    ...FONTS.label,
    color: COLORS.white,
    textAlign: 'center',
  } as TextStyle,
  tokensChip: {
    marginTop: SPACING.md,
    backgroundColor: COLORS.dark,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  } as ViewStyle,
  tokensText: {
    ...FONTS.body,
    color: COLORS.secondary,
    fontWeight: '600',
  } as TextStyle,
  statsRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  } as ViewStyle,
  statCard: {
    width: '31%',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.md,
    alignItems: 'center',
  } as ViewStyle,
  statValue: {
    ...FONTS.sectionTitle,
    color: COLORS.primary,
  } as TextStyle,
  statLabel: {
    ...FONTS.label,
    color: COLORS.textMuted,
    marginTop: SPACING.xs,
  } as TextStyle,
  ctaButton: {
    width: '100%',
    height: HEIGHTS.button,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  } as ViewStyle,
  ctaText: {
    ...FONTS.body,
    color: COLORS.white,
    fontWeight: '700',
  } as TextStyle,
  loginText: {
    ...FONTS.body,
    color: COLORS.primary,
    marginTop: SPACING.sm,
  } as TextStyle,
  bottomArea: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xl,
    gap: SPACING.md,
  } as ViewStyle,
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.sm,
  } as ViewStyle,
  dot: {
    height: 8,
    borderRadius: 999,
  } as ViewStyle,
  dotActive: {
    width: 22,
    backgroundColor: COLORS.primary,
  } as ViewStyle,
  dotInactive: {
    width: 8,
    backgroundColor: COLORS.border,
  } as ViewStyle,
  nextButton: {
    height: HEIGHTS.button,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  } as ViewStyle,
  nextText: {
    ...FONTS.body,
    color: COLORS.white,
    fontWeight: '700',
  } as TextStyle,
});
