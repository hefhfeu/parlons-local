import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';

import {
  COLORS,
  FONTS,
  HEIGHTS,
  RADIUS,
  SHADOWS,
  SPACING,
} from '../../constants/theme';
import { useUser } from '../../contexts/UserContext';
import PuzzleGame from '../../components/games/PuzzleGame';
import MemoryGame from '../../components/games/MemoryGame';
import { collection, getDocs, query } from 'firebase/firestore';
import { db } from '../../src/services/firebase';
import { ActivityIndicator } from 'react-native';

type GameMode = 'select' | 'quiz' | 'result' | 'puzzle' | 'memory';

type QuizWord = {
  id: string;
  french: string;
  dioula: string;
  phonetic: string;
  category: string;
};

const QUIZ_SIZE = 5;
const QUESTION_DURATION = 15;

function shuffleArray<T>(array: T[]) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getRandomWords(sourceArray: QuizWord[], size: number) {
  return shuffleArray(sourceArray).slice(0, size);
}

function getReward(score: number) {
  if (score === 5) return 10;
  if (score >= 3) return 5;
  return 0;
}

function getResultMessage(score: number) {
  if (score <= 2) return 'Continue, tu progresses chaque jour !';
  if (score <= 4) return 'Très bien, tu maîtrises de plus en plus !';
  return 'Parfait ! Tu es imbattable aujourd’hui 🎉';
}

export default function GamesScreen() {
  const { tokens, hearts, addTokens, addQuizResult, recordMistake, buyHearts, spendTokens } = useUser();
  const [mode, setMode] = useState<GameMode>('select');
  const [quizWords, setQuizWords] = useState<QuizWord[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [resultReward, setResultReward] = useState(0);
  const [timeLeft, setTimeLeft] = useState(QUESTION_DURATION);
  const [removedOptions, setRemovedOptions] = useState<string[]>([]);
  const [allWords, setAllWords] = useState<QuizWord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDictionary = async () => {
      try {
        const q = query(collection(db, 'dictionary'));
        const snap = await getDocs(q);
        const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as QuizWord));
        setAllWords(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchDictionary();
  }, []);

  const timerAnim = useRef(new Animated.Value(1)).current;
  const questionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const nextRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentWord = quizWords[currentQuestionIndex];

  const options = useMemo(() => {
    if (!currentWord) return [];

    const wrongOptions = shuffleArray(
      allWords.filter((word) => word.id !== currentWord.id).map((word) => word.dioula)
    ).slice(0, 3);

    const allOptions = shuffleArray([currentWord.dioula, ...wrongOptions]);
    // On filtre les options supprimées par l'indice
    return allOptions.filter(opt => !removedOptions.includes(opt));
  }, [currentWord, removedOptions]);

  useEffect(() => {
    if (mode !== 'quiz' || !currentWord || selectedAnswer) return undefined;

    setTimeLeft(QUESTION_DURATION);
    timerAnim.setValue(1);
    Animated.timing(timerAnim, {
      toValue: 0,
      duration: QUESTION_DURATION * 1000,
      useNativeDriver: false,
    }).start();

    tickRef.current = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    questionTimeoutRef.current = setTimeout(() => {
      handleAnswer('');
    }, QUESTION_DURATION * 1000);

    return () => {
      if (tickRef.current) clearInterval(tickRef.current);
      if (questionTimeoutRef.current) clearTimeout(questionTimeoutRef.current);
    };
  }, [mode, currentWord, selectedAnswer, timerAnim]);

  useEffect(
    () => () => {
      if (tickRef.current) clearInterval(tickRef.current);
      if (questionTimeoutRef.current) clearTimeout(questionTimeoutRef.current);
      if (nextRef.current) clearTimeout(nextRef.current);
    },
    []
  );

  // Sécurité : Arrêt immédiat du jeu si plus de vies
  useEffect(() => {
    if (hearts === 0 && mode !== 'select') {
      setMode('select');
    }
  }, [hearts, mode]);

  const startQuiz = () => {
    setQuizWords(getRandomWords(allWords, QUIZ_SIZE));
    setCurrentQuestionIndex(0);
    setScore(0);
    setSelectedAnswer(null);
    setResultReward(0);
    setRemovedOptions([]);
    setMode('quiz');
  };

  const finishQuiz = (finalScore: number) => {
    const reward = getReward(finalScore);
    setResultReward(reward);
    if (reward > 0) {
      addTokens(reward);
    }
    addQuizResult(finalScore, QUIZ_SIZE);
    setMode('result');
  };

  const goToNextQuestion = (nextScore: number) => {
    if (currentQuestionIndex + 1 >= QUIZ_SIZE) {
      finishQuiz(nextScore);
      return;
    }

    setCurrentQuestionIndex((prev) => prev + 1);
    setSelectedAnswer(null);
    setRemovedOptions([]);
  };

  const handleAnswer = (answer: string) => {
    if (!currentWord || selectedAnswer) return;

    if (tickRef.current) clearInterval(tickRef.current);
    if (questionTimeoutRef.current) clearTimeout(questionTimeoutRef.current);

    const isCorrect = answer === currentWord.dioula;
    const nextScore = isCorrect ? score + 1 : score;

    setSelectedAnswer(answer);
    if (isCorrect) {
      setScore(nextScore);
    } else {
      recordMistake(); // Une faute dans le quiz réduit le compteur vers la perte d'une vie
    }

    nextRef.current = setTimeout(() => {
      goToNextQuestion(nextScore);
    }, 1000);
  };

  const handleHint = () => {
    if (tokens >= 10 && !selectedAnswer && removedOptions.length === 0) {
      if (spendTokens(10)) {
        // On identifie 2 mauvaises réponses
        const wrongOnes = options.filter(opt => opt !== currentWord.dioula);
        const toRemove = shuffleArray(wrongOnes).slice(0, 2);
        setRemovedOptions(toRemove);
      }
    }
  };

  const timerWidth = timerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          {mode !== 'select' && (
            <Pressable onPress={() => setMode('select')} style={styles.quitButton}>
              <Text style={styles.quitButtonText}>✕</Text>
            </Pressable>
          )}
          <Text style={styles.headerTitle}>Jeux</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <View style={styles.tokensChip}>
            <Text style={styles.tokensText}>❤️ {hearts}</Text>
          </View>
          <View style={styles.tokensChip}>
            <Text style={styles.tokensText}>🪙 {tokens}</Text>
          </View>
        </View>
      </View>

      {mode === 'select' && (
        <View style={styles.content}>
          {loading ? (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
              <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
          ) : hearts === 0 ? (
            <View style={styles.resultCard}>
              <Text style={styles.selectionIcon}>💔</Text>
              <Text style={styles.resultTitle}>Plus de vies !</Text>
              <Text style={styles.resultMessage}>Attendez 30 minutes ou achetez une recharge pour jouer.</Text>
              <Pressable 
                style={[styles.primaryButton, { width: '100%', backgroundColor: tokens >= 50 ? COLORS.primary : COLORS.border }]} 
                onPress={() => buyHearts()}
                disabled={tokens < 50}
              >
                <Text style={styles.primaryButtonText}>Recharger (50 🪙)</Text>
              </Pressable>
            </View>
          ) : (
            <>
              <Pressable style={styles.selectionCard} onPress={startQuiz}>
                <Text style={styles.selectionIcon}>🧠</Text>
                <Text style={styles.selectionTitle}>Quiz</Text>
                <Text style={styles.selectionDesc}>Teste ta traduction Dioula en 5 questions.</Text>
              </Pressable>

              <Pressable style={styles.selectionCard} onPress={() => setMode('puzzle')}>
                <Text style={styles.selectionIcon}>🧩</Text>
                <Text style={styles.selectionTitle}>Puzzle</Text>
                <Text style={styles.selectionDesc}>Assemble les syllabes pour former des mots.</Text>
              </Pressable>

              <Pressable style={styles.selectionCard} onPress={() => setMode('memory')}>
                <Text style={styles.selectionIcon}>🃏</Text>
                <Text style={styles.selectionTitle}>Mémoire</Text>
                <Text style={styles.selectionDesc}>Retrouve les paires Français - Dioula.</Text>
              </Pressable>
            </>
          )}
        </View>
      )}

      {mode === 'quiz' && currentWord && (
        <View style={styles.content}>
          <Text style={styles.questionCount}>
            Question {currentQuestionIndex + 1}/{QUIZ_SIZE}
          </Text>

          <View style={styles.timerTrack}>
            <Animated.View style={[styles.timerFill, { width: timerWidth }]} />
          </View>
          
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={styles.timerText}>{timeLeft}s</Text>
            <Pressable 
              style={[styles.hintButton, (tokens < 10 || removedOptions.length > 0) && { opacity: 0.5 }]} 
              onPress={handleHint}
              disabled={tokens < 10 || removedOptions.length > 0 || !!selectedAnswer}
            >
              <Text style={styles.hintButtonText}>💡 Indice (-10🪙)</Text>
            </Pressable>
          </View>

          <View style={styles.questionCard}>
            <Text style={styles.questionLabel}>Traduction de :</Text>
            <Text style={styles.questionWord}>{currentWord.french}</Text>
          </View>

          <View style={styles.optionsContainer}>
            {options.map((option) => {
              const isCorrectOption = option === currentWord.dioula;
              const isSelected = selectedAnswer === option;

              let optionStyle = styles.optionButton;
              if (selectedAnswer && isSelected && isCorrectOption) {
                optionStyle = [styles.optionButton, styles.optionCorrect] as never;
              } else if (selectedAnswer && isSelected && !isCorrectOption) {
                optionStyle = [styles.optionButton, styles.optionWrong] as never;
              }

              return (
                <Pressable
                  key={option}
                  style={optionStyle}
                  onPress={() => handleAnswer(option)}
                  disabled={Boolean(selectedAnswer)}>
                  <Text style={styles.optionText}>{option}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}

      {mode === 'puzzle' && (
        <View style={styles.content}>
          <PuzzleGame 
            dictionary={allWords}
            onComplete={(tokensGained) => {
              addTokens(tokensGained);
              setResultReward(tokensGained);
              setScore(5); // Pour afficher le meilleur message de fin
              setMode('result');
            }} 
            onQuit={() => setMode('select')} 
          />
        </View>
      )}

      {mode === 'memory' && (
        <View style={styles.content}>
          <MemoryGame 
            dictionary={allWords}
            onComplete={(tokensGained) => {
              addTokens(tokensGained);
              setResultReward(tokensGained);
              setScore(5); // Pour afficher le meilleur message de fin
              setMode('result');
            }} 
            onQuit={() => setMode('select')} 
          />
        </View>
      )}

      {mode === 'result' && (
        <View style={styles.content}>
          <View style={styles.resultCard}>
            <Text style={styles.resultTitle}>Résultats</Text>
            <Text style={styles.resultScore}>
              Score : {score}/{QUIZ_SIZE}
            </Text>
            <Text style={styles.resultMessage}>{getResultMessage(score)}</Text>
            <Text style={styles.resultReward}>Jetons gagnés : +{resultReward}</Text>
          </View>

          <Pressable style={styles.primaryButton} onPress={startQuiz}>
            <Text style={styles.primaryButtonText}>Rejouer</Text>
          </Pressable>
          <Pressable style={styles.secondaryButton} onPress={() => setMode('select')}>
            <Text style={styles.secondaryButtonText}>Retour</Text>
          </Pressable>
        </View>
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
    paddingTop: 50, // Ajusté à 50
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    ...FONTS.screenTitle,
    color: COLORS.white,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  quitButton: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.full,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quitButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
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
  content: {
    flex: 1,
    padding: SPACING.md,
    gap: SPACING.md,
  },
  selectionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
    ...SHADOWS.card,
  },
  selectionIcon: {
    fontSize: 32,
    marginBottom: SPACING.xs,
  },
  selectionTitle: {
    ...FONTS.sectionTitle,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  selectionDesc: {
    ...FONTS.body,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  questionCount: {
    ...FONTS.label,
    color: COLORS.textMuted,
  },
  timerTrack: {
    width: '100%',
    height: 8,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surface,
    overflow: 'hidden',
  },
  timerFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
  },
  timerText: {
    ...FONTS.label,
    color: COLORS.primary,
    textAlign: 'right',
  },
  questionCard: {
    backgroundColor: COLORS.dark,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    ...SHADOWS.card,
  },
  questionLabel: {
    ...FONTS.label,
    color: COLORS.white,
    marginBottom: SPACING.xs,
  },
  questionWord: {
    ...FONTS.wordDioula,
    color: COLORS.secondary,
  },
  optionsContainer: {
    gap: SPACING.sm,
  },
  optionButton: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
  },
  optionCorrect: {
    backgroundColor: COLORS.success,
    borderColor: COLORS.success,
  },
  optionWrong: {
    backgroundColor: COLORS.error,
    borderColor: COLORS.error,
  },
  optionText: {
    ...FONTS.body,
    color: COLORS.text,
    textAlign: 'center',
    fontWeight: '600',
  },
  resultCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    ...SHADOWS.card,
  },
  resultTitle: {
    ...FONTS.screenTitle,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  resultScore: {
    ...FONTS.sectionTitle,
    color: COLORS.primary,
    marginBottom: SPACING.xs,
  },
  resultMessage: {
    ...FONTS.body,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  resultReward: {
    ...FONTS.body,
    color: COLORS.secondary,
    fontWeight: '700',
  },
  primaryButton: {
    height: HEIGHTS.button,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    ...FONTS.body,
    color: COLORS.white,
    fontWeight: '700',
  },
  secondaryButton: {
    height: HEIGHTS.button,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    ...FONTS.body,
    color: COLORS.text,
    fontWeight: '600',
  },
  hintButton: {
    backgroundColor: COLORS.surfaceLight,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.secondary,
  },
  hintButtonText: {
    ...FONTS.caption,
    color: COLORS.primary,
    fontWeight: 'bold',
  },
});
