import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, Animated, ViewStyle, TextStyle } from 'react-native';
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING, HEIGHTS } from '../../constants/theme';

// Fonction de mélange de tableau
function shuffleArray<T>(array: T[]) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface MemoryGameProps {
  dictionary: any[];
  onComplete: (tokensGained: number) => void;
  onQuit: () => void;
}

type CardData = {
  id: string; // id unique de la carte
  wordId: string; // id du mot pour faire la paire
  text: string;
  type: 'french' | 'dioula';
  isFlipped: boolean;
  isMatched: boolean;
};

const PAIRS_COUNT = 6;
const TOKENS_REWARD = 15;

export default function MemoryGame({ dictionary, onComplete, onQuit }: MemoryGameProps) {
  const [cards, setCards] = useState<CardData[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [matchesCount, setMatchesCount] = useState(0);

  // Initialisation du jeu
  useEffect(() => {
    if (!dictionary || dictionary.length === 0) return;
    const randomWords = shuffleArray(dictionary).slice(0, PAIRS_COUNT);
    const initialCards: CardData[] = [];
    
    randomWords.forEach((word) => {
      initialCards.push({
        id: `${word.id}-fr`,
        wordId: word.id,
        text: word.french,
        type: 'french',
        isFlipped: false,
        isMatched: false,
      });
      initialCards.push({
        id: `${word.id}-di`,
        wordId: word.id,
        text: word.dioula,
        type: 'dioula',
        isFlipped: false,
        isMatched: false,
      });
    });

    setCards(shuffleArray(initialCards));
  }, []);

  const handleCardPress = (index: number) => {
    if (isProcessing) return;
    if (cards[index].isFlipped || cards[index].isMatched) return;

    const newCards = [...cards];
    newCards[index].isFlipped = true;
    setCards(newCards);

    const newFlipped = [...flippedIndices, index];
    setFlippedIndices(newFlipped);

    if (newFlipped.length === 2) {
      setIsProcessing(true);
      const [firstIndex, secondIndex] = newFlipped;
      const firstCard = newCards[firstIndex];
      const secondCard = newCards[secondIndex];

      if (firstCard.wordId === secondCard.wordId && firstCard.type !== secondCard.type) {
        // Match !
        setTimeout(() => {
          const matchedCards = [...cards];
          matchedCards[firstIndex].isMatched = true;
          matchedCards[secondIndex].isMatched = true;
          setCards(matchedCards);
          setFlippedIndices([]);
          setIsProcessing(false);
          
          const newMatchesCount = matchesCount + 1;
          setMatchesCount(newMatchesCount);
          
          if (newMatchesCount === PAIRS_COUNT) {
            setTimeout(() => onComplete(TOKENS_REWARD), 500);
          }
        }, 500);
      } else {
        // Erreur
        setTimeout(() => {
          const resetCards = [...cards];
          resetCards[firstIndex].isFlipped = false;
          resetCards[secondIndex].isFlipped = false;
          setCards(resetCards);
          setFlippedIndices([]);
          setIsProcessing(false);
        }, 1000);
      }
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.progressText}>Paires trouvées : {matchesCount} / {PAIRS_COUNT}</Text>
        <Text style={styles.instruction}>Associe le français au dioula</Text>
      </View>

      <View style={styles.grid}>
        {cards.map((card, index) => {
          const isVisible = card.isFlipped || card.isMatched;
          return (
            <Pressable
              key={card.id}
              style={[
                styles.card,
                isVisible && styles.cardFlipped,
                card.isMatched && styles.cardMatched
              ]}
              onPress={() => handleCardPress(index)}
            >
              {isVisible ? (
                <Text style={[styles.cardText, card.type === 'dioula' && styles.cardTextDioula]}>
                  {card.text}
                </Text>
              ) : (
                <Text style={styles.cardBack}>❓</Text>
              )}
            </Pressable>
          );
        })}
      </View>

      <View style={styles.footer}>
        <Pressable style={styles.secondaryButton} onPress={onQuit}>
          <Text style={styles.secondaryButtonText}>Quitter</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  } as ViewStyle,
  header: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  } as ViewStyle,
  progressText: {
    ...FONTS.label,
    color: COLORS.primary,
    marginBottom: SPACING.xs,
  } as TextStyle,
  instruction: {
    ...FONTS.body,
    color: COLORS.textMuted,
  } as TextStyle,
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: SPACING.sm,
  } as ViewStyle,
  card: {
    width: '30%',
    aspectRatio: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xs,
    ...SHADOWS.card,
    elevation: 2,
    borderWidth: 2,
    borderColor: 'transparent',
  } as ViewStyle,
  cardFlipped: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.primary,
  } as ViewStyle,
  cardMatched: {
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
    borderColor: COLORS.success,
    opacity: 0.8,
  } as ViewStyle,
  cardText: {
    ...FONTS.label,
    color: COLORS.text,
    textAlign: 'center',
  } as TextStyle,
  cardTextDioula: {
    color: COLORS.primary,
    fontWeight: 'bold',
  } as TextStyle,
  cardBack: {
    fontSize: 24,
    opacity: 0.5,
  } as TextStyle,
  footer: {
    marginTop: 'auto',
    paddingTop: SPACING.xl,
  } as ViewStyle,
  secondaryButton: {
    height: HEIGHTS.button,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  } as ViewStyle,
  secondaryButtonText: {
    ...FONTS.body,
    color: COLORS.text,
    fontWeight: '600',
  } as TextStyle,
});
