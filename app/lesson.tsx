// app/lesson.tsx
// ParlonsLocal — Écran de leçon interactive
// J-Crafters Studio — 2026

import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  Pressable,
  ScrollView,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { COLORS, FONTS, RADIUS, SHADOWS, SPACING } from '../constants/theme';
import { useUser } from '../contexts/UserContext';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../src/services/firebase';
import { ActivityIndicator } from 'react-native';
import { speak } from '../utils/audio';
import { trackEvent } from '../src/services/firebase';
import { ViewStyle, TextStyle } from 'react-native';

interface LessonContent {
  type: 'concept' | 'vocabulary' | 'quiz';
  title: string;
  content: string;
  dioula?: string;
  french?: string;
  phonetic?: string;
  options?: string[];
  correctAnswer?: string;
}

interface Lesson {
  id: string;
  title: string;
  category: string;
  tokensReward: number;
  contents: LessonContent[];
}

export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { 
    tokens, 
    hearts, 
    addTokens, 
    recordMistake, 
    completeLesson, 
    buyHearts 
  } = useUser();

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isFinished, setIsFinished] = useState(false);
  const [correctAnswersCount, setCorrectAnswersCount] = useState(0);
  const [totalQuizSteps, setTotalQuizSteps] = useState(0);

  // ── Chargement de la leçon depuis Firestore ──
  useEffect(() => {
    const fetchLesson = async () => {
      if (!id) return;
      try {
        const lessonRef = doc(db, 'lessons', id);
        const lessonSnap = await getDoc(lessonRef);
        if (lessonSnap.exists()) {
          const lessonData = { id: lessonSnap.id, ...lessonSnap.data() } as Lesson;
          setLesson(lessonData);
          
          // Compter les quiz
          const count = lessonData.contents.filter(c => c.type === 'quiz').length;
          setTotalQuizSteps(count);
        }
      } catch (error) {
        console.error("Erreur de chargement de la leçon:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchLesson();
    
    // Tracking : Leçon ouverte
    if (id) {
      trackEvent('lesson_open', { lesson_id: id });
    }
  }, [id]);

  // Écran de CHARGEMENT
  if (loading) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={[styles.metaText, { marginTop: 20 }]}>Chargement de la leçon...</Text>
      </SafeAreaView>
    );
  }

  // Sécurité si leçon non trouvée
  if (!lesson) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <Text style={styles.errorText}>Leçon introuvable</Text>
        <Pressable onPress={() => router.back()} style={styles.button}>
          <Text style={styles.buttonText}>Retour</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  // ÉCRAN DE BLOCAGE SI 0 VIE
  if (hearts === 0) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <Text style={styles.finishedIcon}>💔</Text>
        <Text style={styles.errorText}>Plus de vies !</Text>
        <Text style={styles.finishedSubtitle}>
          Attendez 30 minutes ou achetez une recharge.
        </Text>
        
        <Pressable 
          style={[styles.button, { backgroundColor: tokens >= 50 ? COLORS.primary : COLORS.border, marginBottom: 10 }]} 
          onPress={() => buyHearts()}
          disabled={tokens < 50}
        >
          <Text style={styles.buttonText}>Recharger (50 🪙)</Text>
        </Pressable>

        <Pressable onPress={() => router.back()}>
          <Text style={styles.metaText}>Plus tard</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const currentStep = lesson.contents[currentStepIndex];
  const progressPercent = Math.round((currentStepIndex / lesson.contents.length) * 100);

  const handleNext = () => {
    if (currentStepIndex < lesson.contents.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
      setSelectedAnswer(null);
    } else {
      setIsFinished(true);
      // Récompense uniquement si on a au moins 50% de réussite (si quiz présent)
      const successRate = totalQuizSteps > 0 ? correctAnswersCount / totalQuizSteps : 1;
      
      if (successRate >= 0.5) {
        const reward = Math.round(lesson.tokensReward * (successRate === 1 ? 1 : 0.5));
        addTokens(reward);
        completeLesson(lesson.id);
        
        // Tracking : Leçon réussie
        trackEvent('lesson_complete', { 
          lesson_id: lesson.id, 
          reward: reward,
          score: successRate 
        });
      } else {
        // Tracking : Leçon échouée
        trackEvent('lesson_fail', { 
          lesson_id: lesson.id, 
          score: successRate 
        });
      }
    }
  };

  const handleComplete = () => {
    router.back();
  };

  // ────────────────────────────────────────────────────────────────────────
  // Écran de FIN de leçon
  // ────────────────────────────────────────────────────────────────────────
  if (isFinished) {
    const successRate = totalQuizSteps > 0 ? correctAnswersCount / totalQuizSteps : 1;
    const isPerfect = successRate === 1;
    const hasPassed = successRate >= 0.5;
    const reward = Math.round(lesson.tokensReward * (isPerfect ? 1 : 0.5));

    return (
      <SafeAreaView style={styles.finishedContainer}>
        <View style={styles.finishedContent}>
          <Text style={styles.finishedIcon}>{isPerfect ? '🎉' : hasPassed ? '👍' : '💪'}</Text>
          <Text style={styles.finishedTitle}>
            {isPerfect ? 'Félicitations !' : hasPassed ? 'Bien joué !' : 'Continue à t\'entraîner'}
          </Text>
          <Text style={styles.finishedSubtitle}>
            {hasPassed 
              ? `Vous avez complété la leçon "${lesson.title}" avec ${correctAnswersCount}/${totalQuizSteps} correctes.`
              : `Tu peux faire mieux ! Revois la leçon pour gagner des jetons.`}
          </Text>
          
          {hasPassed && (
            <View style={styles.rewardCard}>
              <Text style={styles.rewardLabel}>RÉCOMPENSE</Text>
              <Text style={styles.rewardValue}>+ {reward} jetons 🪙</Text>
            </View>
          )}
        </View>

        <View style={styles.footer}>
          <Pressable style={styles.primaryButton} onPress={handleComplete}>
            <Text style={styles.primaryButtonText}>{hasPassed ? 'Terminer' : 'Réessayer'}</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // ────────────────────────────────────────────────────────────────────────
  // Rendu selon le type d'étape
  // ────────────────────────────────────────────────────────────────────────
  const renderStepContent = (step: LessonContent) => {
    switch (step.type) {
      case 'concept':
        return (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{step.title}</Text>
            <Text style={styles.cardText}>{step.content}</Text>
          </View>
        );

      case 'vocabulary':
        return (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{step.title}</Text>
            <Text style={styles.cardText}>{step.content}</Text>
            
            <View style={styles.vocabBox}>
              <Text style={styles.vocabDioula}>{step.dioula}</Text>
              <Text style={styles.vocabFrench}>{step.french}</Text>
              <Text style={styles.vocabPhonetic}>{step.phonetic}</Text>
              
              <Pressable 
                style={styles.vocabAudioButton}
                onPress={() => speak(step.dioula || '')}
              >
                <Ionicons name="volume-medium" size={24} color={COLORS.white} />
                <Text style={styles.vocabAudioText}>Écouter</Text>
              </Pressable>
            </View>
          </View>
        );

      case 'quiz':
        const isCorrect = selectedAnswer === step.correctAnswer;
        const hasAnswered = selectedAnswer !== null;

        return (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{step.title}</Text>
            <Text style={styles.cardText}>{step.content}</Text>

            <View style={styles.optionsList}>
              {step.options?.map((option) => {
                let btnStyle: any[] = [styles.optionButton];
                let textStyle = [styles.optionText];
                
                if (hasAnswered) {
                  if (option === step.correctAnswer) {
                    btnStyle.push(styles.optionCorrect);
                    textStyle.push(styles.optionTextSelected);
                  } else if (option === selectedAnswer) {
                    btnStyle.push(styles.optionWrong);
                    textStyle.push(styles.optionTextSelected);
                  }
                } else if (selectedAnswer === option) {
                  btnStyle.push(styles.optionSelected);
                }

                return (
                  <Pressable
                    key={option}
                    style={btnStyle}
                    onPress={() => {
                      if (!hasAnswered) {
                        setSelectedAnswer(option);
                        if (option !== step.correctAnswer) {
                          recordMistake();
                          trackEvent('quiz_wrong', { lesson_id: id, step_title: step.title });
                        } else {
                          setCorrectAnswersCount(prev => prev + 1);
                          trackEvent('quiz_correct', { lesson_id: id, step_title: step.title });
                        }
                      }
                    }}
                    disabled={hasAnswered}
                  >
                    <Text style={textStyle}>{option}</Text>
                  </Pressable>
                );
              })}
            </View>

            {hasAnswered && (
              <View style={[styles.feedbackBox, isCorrect ? styles.feedbackSuccess : styles.feedbackError]}>
                <Text style={[styles.feedbackText, isCorrect ? styles.feedbackTextSuccess : styles.feedbackTextError]}>
                  {isCorrect ? 'Excellent ! 🎉' : `Oops ! La bonne réponse était : ${step.correctAnswer}`}
                </Text>
              </View>
            )}
          </View>
        );
      
      default:
        return null;
    }
  };

  const isNextDisabled = currentStep.type === 'quiz' && selectedAnswer === null;

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* HEADER : Bouton quitter + Barre de progression + Vies */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.closeButton}>
          <Ionicons name="close" size={28} color={COLORS.textMuted} />
        </Pressable>
        <View style={styles.progressBarContainer}>
          <View style={[styles.progressBarFill, { width: `${progressPercent}%` }]} />
        </View>
        <View style={[styles.tokensChip, { marginLeft: 10, backgroundColor: COLORS.surfaceLight }]}>
          <Text style={[styles.tokensText, { color: COLORS.primary }]}>❤️ {hearts}</Text>
        </View>
      </View>

      {/* CONTENU DE L'ÉTAPE */}
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        {renderStepContent(currentStep)}
      </ScrollView>

      {/* FOOTER : Bouton Suivant */}
      <View style={styles.footer}>
        <Pressable
          style={[styles.primaryButton, isNextDisabled && styles.primaryButtonDisabled]}
          onPress={handleNext}
          disabled={isNextDisabled}
        >
          <Text style={styles.primaryButtonText}>
            {currentStepIndex === lesson.contents.length - 1 ? 'Terminer' : 'Suivant'}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  } as ViewStyle,
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
  } as ViewStyle,
  errorText: {
    ...FONTS.screenTitle,
    color: COLORS.text,
    marginBottom: SPACING.lg,
  } as TextStyle,
  button: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.full,
  } as ViewStyle,
  buttonText: {
    ...FONTS.label,
    color: COLORS.white,
  } as TextStyle,
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingTop: 40,
    paddingBottom: SPACING.sm,
  } as ViewStyle,
  closeButton: {
    padding: SPACING.xs,
    marginRight: SPACING.sm,
  } as ViewStyle,
  progressBarContainer: {
    flex: 1,
    height: 16,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  } as ViewStyle,
  progressBarFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
  } as ViewStyle,
  container: {
    flex: 1,
  } as ViewStyle,
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: SPACING.md,
  } as ViewStyle,
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    ...SHADOWS.card,
  } as ViewStyle,
  cardTitle: {
    ...FONTS.screenTitle,
    color: COLORS.text,
    marginBottom: SPACING.md,
  } as TextStyle,
  cardText: {
    ...FONTS.body,
    color: COLORS.text,
    lineHeight: 24,
    marginBottom: SPACING.lg,
  } as TextStyle,
  vocabBox: {
    backgroundColor: COLORS.surfaceLight,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  } as ViewStyle,
  vocabDioula: {
    ...FONTS.wordDioula,
    color: COLORS.primary,
    fontSize: 28,
    marginBottom: SPACING.xs,
  } as TextStyle,
  vocabAudioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    marginTop: SPACING.md,
    gap: SPACING.xs,
  } as ViewStyle,
  vocabAudioText: {
    ...FONTS.label,
    color: COLORS.white,
    fontWeight: 'bold',
  } as TextStyle,
  vocabFrench: {
    ...FONTS.body,
    color: COLORS.text,
    fontWeight: 'bold',
    marginBottom: SPACING.xs,
  } as TextStyle,
  vocabPhonetic: {
    ...FONTS.phonetic,
    color: COLORS.textMuted,
  } as TextStyle,
  optionsList: {
    gap: SPACING.sm,
  } as ViewStyle,
  optionButton: {
    borderWidth: 2,
    borderColor: COLORS.border,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  } as ViewStyle,
  optionSelected: {
    borderColor: COLORS.primary,
    backgroundColor: 'rgba(192, 98, 47, 0.1)',
  } as ViewStyle,
  optionCorrect: {
    borderColor: COLORS.success,
    backgroundColor: COLORS.success,
  } as ViewStyle,
  optionWrong: {
    borderColor: COLORS.error,
    backgroundColor: COLORS.error,
  } as ViewStyle,
  optionText: {
    ...FONTS.label,
    color: COLORS.text,
  } as TextStyle,
  optionTextSelected: {
    color: COLORS.white,
    fontWeight: 'bold',
  } as TextStyle,
  feedbackBox: {
    marginTop: SPACING.lg,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  } as ViewStyle,
  feedbackSuccess: {
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
  } as ViewStyle,
  feedbackError: {
    backgroundColor: 'rgba(244, 67, 54, 0.1)',
  } as ViewStyle,
  feedbackText: {
    ...FONTS.label,
    fontWeight: 'bold',
  } as TextStyle,
  feedbackTextSuccess: {
    color: COLORS.success,
  } as TextStyle,
  feedbackTextError: {
    color: COLORS.error,
  } as TextStyle,
  footer: {
    padding: SPACING.md,
    paddingBottom: 40,
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  } as ViewStyle,
  primaryButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.full,
    alignItems: 'center',
  } as ViewStyle,
  primaryButtonDisabled: {
    backgroundColor: COLORS.border,
  } as ViewStyle,
  primaryButtonText: {
    ...FONTS.label,
    color: COLORS.white,
    fontWeight: 'bold',
  } as TextStyle,
  finishedContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  } as ViewStyle,
  finishedContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  } as ViewStyle,
  finishedIcon: {
    fontSize: 80,
    marginBottom: SPACING.lg,
  } as TextStyle,
  finishedTitle: {
    ...FONTS.screenTitle,
    color: COLORS.text,
    fontSize: 32,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  } as TextStyle,
  finishedSubtitle: {
    ...FONTS.body,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginBottom: SPACING.xxl,
  } as TextStyle,
  rewardCard: {
    backgroundColor: COLORS.surface,
    padding: SPACING.xl,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    width: '100%',
    ...SHADOWS.card,
  } as ViewStyle,
  rewardLabel: {
    ...FONTS.caption,
    color: COLORS.textMuted,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: SPACING.xs,
  } as TextStyle,
  rewardValue: {
    ...FONTS.sectionTitle,
    color: COLORS.primary,
    fontSize: 24,
  } as TextStyle,
  tokensChip: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
  } as ViewStyle,
  tokensText: {
    ...FONTS.label,
    color: COLORS.white,
    fontWeight: 'bold',
  } as TextStyle,
  metaText: {
    ...FONTS.caption,
    color: COLORS.textMuted,
    textDecorationLine: 'underline',
    marginTop: SPACING.sm,
  } as TextStyle,
});
