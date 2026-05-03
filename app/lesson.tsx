// app/lesson.tsx
// ParlonsLocal — Écran de leçon interactive
// J-Crafters Studio — 2026

import React, { useState } from 'react';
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
import { MOCK_LESSONS, Lesson, LessonContent } from '../src/mock/lessons';

export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { addTokens, completeLesson } = useUser();
  
  const lesson: Lesson | undefined = MOCK_LESSONS.find((l) => l.id === id);
  
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isFinished, setIsFinished] = useState(false);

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

  const currentStep = lesson.contents[currentStepIndex];
  const progressPercent = Math.round((currentStepIndex / lesson.contents.length) * 100);

  const handleNext = () => {
    if (currentStepIndex < lesson.contents.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
      setSelectedAnswer(null);
    } else {
      setIsFinished(true);
      // Récompense : + jetons
      addTokens(lesson.tokensReward);
      completeLesson(lesson.id);
    }
  };

  const handleComplete = () => {
    router.back();
  };

  // ────────────────────────────────────────────────────────────────────────
  // Écran de FIN de leçon
  // ────────────────────────────────────────────────────────────────────────
  if (isFinished) {
    return (
      <SafeAreaView style={styles.finishedContainer}>
        <View style={styles.finishedContent}>
          <Text style={styles.finishedIcon}>🎉</Text>
          <Text style={styles.finishedTitle}>Félicitations !</Text>
          <Text style={styles.finishedSubtitle}>
            Vous avez complété la leçon "{lesson.title}"
          </Text>
          
          <View style={styles.rewardCard}>
            <Text style={styles.rewardLabel}>RÉCOMPENSE</Text>
            <Text style={styles.rewardValue}>+ {lesson.tokensReward} jetons 🪙</Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Pressable style={styles.primaryButton} onPress={handleComplete}>
            <Text style={styles.primaryButtonText}>Terminer</Text>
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
                let btnStyle = [styles.optionButton];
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
                    onPress={() => !hasAnswered && setSelectedAnswer(option)}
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
      {/* HEADER : Bouton quitter + Barre de progression */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.closeButton}>
          <Ionicons name="close" size={28} color={COLORS.textMuted} />
        </Pressable>
        <View style={styles.progressBarContainer}>
          <View style={[styles.progressBarFill, { width: `${progressPercent}%` }]} />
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
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
  },
  errorText: {
    ...FONTS.screenTitle,
    color: COLORS.text,
    marginBottom: SPACING.lg,
  },
  button: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.full,
  },
  buttonText: {
    ...FONTS.label,
    color: COLORS.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingTop: 40, // Redescend la barre pour éviter l'encoche (notch) du téléphone
    paddingBottom: SPACING.sm,
  },
  closeButton: {
    padding: SPACING.xs,
    marginRight: SPACING.sm,
  },
  progressBarContainer: {
    flex: 1,
    height: 16, // Barre plus épaisse et plus visible
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
  },
  container: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: SPACING.md,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    ...SHADOWS.card,
  },
  cardTitle: {
    ...FONTS.screenTitle,
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  cardText: {
    ...FONTS.body,
    color: COLORS.text,
    lineHeight: 24,
    marginBottom: SPACING.lg,
  },
  vocabBox: {
    backgroundColor: COLORS.surfaceLight,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  vocabDioula: {
    ...FONTS.wordDioula,
    color: COLORS.primary,
    fontSize: 28,
    marginBottom: SPACING.xs,
  },
  vocabFrench: {
    ...FONTS.body,
    color: COLORS.text,
    fontWeight: 'bold',
    marginBottom: SPACING.xs,
  },
  vocabPhonetic: {
    ...FONTS.phonetic,
    color: COLORS.textMuted,
  },
  optionsList: {
    gap: SPACING.sm,
  },
  optionButton: {
    borderWidth: 2,
    borderColor: COLORS.border,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  optionSelected: {
    borderColor: COLORS.primary,
    backgroundColor: 'rgba(192, 98, 47, 0.1)',
  },
  optionCorrect: {
    borderColor: COLORS.success,
    backgroundColor: COLORS.success,
  },
  optionWrong: {
    borderColor: COLORS.danger,
    backgroundColor: COLORS.danger,
  },
  optionText: {
    ...FONTS.label,
    color: COLORS.text,
  },
  optionTextSelected: {
    color: COLORS.white,
    fontWeight: 'bold',
  },
  feedbackBox: {
    marginTop: SPACING.lg,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  feedbackSuccess: {
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
  },
  feedbackError: {
    backgroundColor: 'rgba(244, 67, 54, 0.1)',
  },
  feedbackText: {
    ...FONTS.label,
    fontWeight: 'bold',
  },
  feedbackTextSuccess: {
    color: COLORS.success,
  },
  feedbackTextError: {
    color: COLORS.danger,
  },
  footer: {
    padding: SPACING.md,
    paddingBottom: 40, // Remonte le bouton plus haut sur l'écran
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.full,
    alignItems: 'center',
  },
  primaryButtonDisabled: {
    backgroundColor: COLORS.border,
  },
  primaryButtonText: {
    ...FONTS.label,
    color: COLORS.white,
    fontWeight: 'bold',
  },
  finishedContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  finishedContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  finishedIcon: {
    fontSize: 80,
    marginBottom: SPACING.lg,
  },
  finishedTitle: {
    ...FONTS.screenTitle,
    color: COLORS.text,
    fontSize: 32,
    marginBottom: SPACING.sm,
  },
  finishedSubtitle: {
    ...FONTS.body,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginBottom: SPACING.xxl,
  },
  rewardCard: {
    backgroundColor: COLORS.surface,
    padding: SPACING.xl,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    width: '100%',
    ...SHADOWS.card,
  },
  rewardLabel: {
    ...FONTS.caption,
    color: COLORS.textMuted,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: SPACING.xs,
  },
  rewardValue: {
    ...FONTS.sectionTitle,
    color: COLORS.primary,
    fontSize: 24,
  },
});
