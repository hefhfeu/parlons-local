import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, ViewStyle, TextStyle } from 'react-native';
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING, HEIGHTS } from '../../constants/theme';
import { useUser } from '../../contexts/UserContext';

// Fonction de mélange de tableau
function shuffleArray<T>(array: T[]) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface PuzzleGameProps {
  dictionary: any[];
  onComplete: (tokensGained: number) => void;
  onQuit: () => void;
}

const WORDS_COUNT = 5;
const TOKENS_REWARD = 10;

export default function PuzzleGame({ dictionary, onComplete, onQuit }: PuzzleGameProps) {
  const { tokens, spendTokens } = useUser();
  const [words, setWords] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  
  // Lettres disponibles (mélangées)
  const [availableLetters, setAvailableLetters] = useState<{id: string, char: string}[]>([]);
  // Lettres placées par l'utilisateur
  const [placedLetters, setPlacedLetters] = useState<{id: string, char: string}[]>([]);

  // Initialisation des mots
  useEffect(() => {
    if (dictionary && dictionary.length > 0) {
      const randomWords = shuffleArray(dictionary).slice(0, WORDS_COUNT);
      setWords(randomWords);
    }
  }, [dictionary]);

  // Initialisation des lettres pour le mot courant
  useEffect(() => {
    if (words.length > 0 && currentIndex < words.length) {
      const currentWord = words[currentIndex].dioula.replace(/\s+/g, ''); // On enlève les espaces pour simplifier
      
      const letters = currentWord.split('').map((char: string, index: number) => ({
        id: `${index}-${char}`,
        char,
      }));
      
      setAvailableLetters(shuffleArray(letters));
      setPlacedLetters([]);
    }
  }, [words, currentIndex]);

  const handleSelectLetter = (letter: {id: string, char: string}) => {
    setAvailableLetters(prev => prev.filter(l => l.id !== letter.id));
    setPlacedLetters(prev => [...prev, letter]);
  };

  const handleRemoveLetter = (letter: {id: string, char: string}) => {
    setPlacedLetters(prev => prev.filter(l => l.id !== letter.id));
    setAvailableLetters(prev => [...prev, letter]);
  };

  const handleHint = () => {
    const targetWord = words[currentIndex].dioula.replace(/\s+/g, '');
    const currentLength = placedLetters.length;
    
    if (currentLength < targetWord.length) {
      const nextChar = targetWord[currentLength];
      // On cherche la lettre correspondante dans les disponibles
      const letterToMove = availableLetters.find(l => l.char === nextChar);
      
      if (letterToMove && tokens >= 10) {
        if (spendTokens(10)) {
          handleSelectLetter(letterToMove);
        }
      }
    }
  };

  // Vérification
  useEffect(() => {
    if (words.length === 0 || currentIndex >= words.length) return;
    
    const targetWord = words[currentIndex].dioula.replace(/\s+/g, '');
    const currentGuess = placedLetters.map(l => l.char).join('');

    if (currentGuess === targetWord && availableLetters.length === 0) {
      // Victoire pour ce mot !
      setTimeout(() => {
        if (currentIndex + 1 >= WORDS_COUNT) {
          onComplete(TOKENS_REWARD);
        } else {
          setCurrentIndex(prev => prev + 1);
        }
      }, 500);
    }
  }, [placedLetters, availableLetters, currentIndex, words, onComplete]);

  if (words.length === 0 || currentIndex >= words.length) {
    return <View style={styles.container} />;
  }

  const currentWordData = words[currentIndex];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.progressText}>Mot {currentIndex + 1} / {WORDS_COUNT}</Text>
        <Text style={styles.instruction}>Remets les lettres dans le bon ordre</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.frenchWord}>{currentWordData.french}</Text>
        <Pressable 
          style={[styles.hintButton, (tokens < 10 || availableLetters.length === 0) && { opacity: 0.5 }]} 
          onPress={handleHint}
          disabled={tokens < 10 || availableLetters.length === 0}
        >
          <Text style={styles.hintButtonText}>💡 Indice (-10🪙)</Text>
        </Pressable>
      </View>

      <View style={styles.playArea}>
        {/* Zone des lettres placées */}
        <View style={styles.dropZone}>
          {placedLetters.length === 0 ? (
            <Text style={styles.dropZonePlaceholder}>Tape sur les lettres...</Text>
          ) : (
            placedLetters.map(letter => (
              <Pressable 
                key={letter.id} 
                style={[styles.letterBlock, styles.letterPlaced]}
                onPress={() => handleRemoveLetter(letter)}
              >
                <Text style={styles.letterTextPlaced}>{letter.char}</Text>
              </Pressable>
            ))
          )}
        </View>

        {/* Zone des lettres disponibles */}
        <View style={styles.availableZone}>
          {availableLetters.map(letter => (
            <Pressable 
              key={letter.id} 
              style={styles.letterBlock}
              onPress={() => handleSelectLetter(letter)}
            >
              <Text style={styles.letterText}>{letter.char}</Text>
            </Pressable>
          ))}
        </View>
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
  card: {
    backgroundColor: COLORS.white,
    padding: SPACING.xl,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    marginBottom: SPACING.xl,
    ...SHADOWS.card,
  } as ViewStyle,
  frenchWord: {
    ...FONTS.sectionTitle,
    color: COLORS.text,
  } as TextStyle,
  playArea: {
    flex: 1,
  } as ViewStyle,
  dropZone: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    minHeight: 80,
    backgroundColor: 'rgba(192, 98, 47, 0.05)',
    borderWidth: 2,
    borderColor: COLORS.primary,
    borderStyle: 'dashed',
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
    gap: SPACING.xs,
    marginBottom: SPACING.xl,
  } as ViewStyle,
  dropZonePlaceholder: {
    ...FONTS.body,
    color: COLORS.textMuted,
    marginTop: SPACING.md,
  } as TextStyle,
  availableZone: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: SPACING.sm,
  } as ViewStyle,
  letterBlock: {
    width: 48,
    height: 48,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.card,
    elevation: 2,
  } as ViewStyle,
  letterPlaced: {
    backgroundColor: COLORS.primary,
  } as ViewStyle,
  letterText: {
    ...FONTS.sectionTitle,
    color: COLORS.text,
  } as TextStyle,
  letterTextPlaced: {
    ...FONTS.sectionTitle,
    color: COLORS.white,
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
  hintButton: {
    marginTop: SPACING.sm,
    backgroundColor: COLORS.surfaceLight,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.secondary,
  } as ViewStyle,
  hintButtonText: {
    ...FONTS.caption,
    color: COLORS.primary,
    fontWeight: 'bold',
  } as TextStyle,
});
