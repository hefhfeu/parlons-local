// contexts/UserContext.tsx
// ParlonsLocal — State global partagé entre tous les écrans
// J-Crafters Studio — 2026

import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

// ─────────────────────────────────────────
// Types
// ─────────────────────────────────────────
export interface UserProfile {
  pseudo: string;
  email: string;
  avatarColor: string;
  level: 'Débutant' | 'Intermédiaire' | 'Avancé' | 'Maître';
}

export interface QuizResult {
  score: number;
  total: number;
  date: string;
}

export interface UserState {
  // Profil
  profile: UserProfile;
  // Progression
  tokens: number;
  streak: number;
  masteredWordIds: Set<string>;
  completedLessonIds: Set<string>;
  quizHistory: QuizResult[];
  dailyWordsLearned: number;
  dailyWordsGoal: number;
}

export interface UserActions {
  // Profil
  updateProfile: (updates: Partial<UserProfile>) => void;
  // Jetons
  addTokens: (amount: number) => void;
  // Mots
  markWordMastered: (wordId: string) => void;
  unmarkWordMastered: (wordId: string) => void;
  isWordMastered: (wordId: string) => boolean;
  // Leçons
  completeLesson: (lessonId: string) => void;
  isLessonCompleted: (lessonId: string) => boolean;
  // Quiz
  addQuizResult: (score: number, total: number) => void;
  // Progression quotidienne
  incrementDailyWords: () => void;
}

type UserContextType = UserState & UserActions;

// ─────────────────────────────────────────
// Valeurs par défaut (utilisateur mock)
// ─────────────────────────────────────────
const DEFAULT_PROFILE: UserProfile = {
  pseudo: 'Kofi Traoré',
  email: 'kofi@exemple.com',
  avatarColor: '#C0622F', // Terracotta (COLORS.primary)
  level: 'Débutant',
};

// ─────────────────────────────────────────
// Context
// ─────────────────────────────────────────
const UserContext = createContext<UserContextType | null>(null);

// ─────────────────────────────────────────
// Hook d'accès (avec erreur claire si hors Provider)
// ─────────────────────────────────────────
export function useUser(): UserContextType {
  const ctx = useContext(UserContext);
  if (!ctx) {
    throw new Error('useUser() doit être utilisé à l\'intérieur de <UserProvider>');
  }
  return ctx;
}

// ─────────────────────────────────────────
// Provider
// ─────────────────────────────────────────
export function UserProvider({ children }: { children: React.ReactNode }) {
  // ── State ──
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [tokens, setTokens] = useState(120);
  const [streak] = useState(7);
  const [masteredWordIds, setMasteredWordIds] = useState<Set<string>>(new Set());
  const [completedLessonIds, setCompletedLessonIds] = useState<Set<string>>(new Set());
  const [quizHistory, setQuizHistory] = useState<QuizResult[]>([]);
  const [dailyWordsLearned, setDailyWordsLearned] = useState(3);
  const [dailyWordsGoal] = useState(10);

  // ── Actions ──
  const updateProfile = useCallback((updates: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...updates }));
  }, []);

  const addTokens = useCallback((amount: number) => {
    setTokens((prev) => prev + amount);
  }, []);

  const markWordMastered = useCallback((wordId: string) => {
    setMasteredWordIds((prev) => {
      if (prev.has(wordId)) return prev;
      const next = new Set(prev);
      next.add(wordId);
      return next;
    });
    // +2 jetons par mot maîtrisé
    setTokens((prev) => prev + 2);
  }, []);

  const unmarkWordMastered = useCallback((wordId: string) => {
    setMasteredWordIds((prev) => {
      if (!prev.has(wordId)) return prev;
      const next = new Set(prev);
      next.delete(wordId);
      return next;
    });
  }, []);

  const isWordMastered = useCallback(
    (wordId: string) => masteredWordIds.has(wordId),
    [masteredWordIds]
  );

  const completeLesson = useCallback((lessonId: string) => {
    setCompletedLessonIds((prev) => {
      if (prev.has(lessonId)) return prev;
      const next = new Set(prev);
      next.add(lessonId);
      return next;
    });
    // +5 jetons par leçon terminée
    setTokens((prev) => prev + 5);
  }, []);

  const isLessonCompleted = useCallback(
    (lessonId: string) => completedLessonIds.has(lessonId),
    [completedLessonIds]
  );

  const addQuizResult = useCallback((score: number, total: number) => {
    setQuizHistory((prev) => [
      ...prev,
      { score, total, date: new Date().toISOString() },
    ]);
  }, []);

  const incrementDailyWords = useCallback(() => {
    setDailyWordsLearned((prev) => prev + 1);
  }, []);

  // ── Valeur du Context ──
  const value = useMemo<UserContextType>(
    () => ({
      // State
      profile,
      tokens,
      streak,
      masteredWordIds,
      completedLessonIds,
      quizHistory,
      dailyWordsLearned,
      dailyWordsGoal,
      // Actions
      updateProfile,
      addTokens,
      markWordMastered,
      unmarkWordMastered,
      isWordMastered,
      completeLesson,
      isLessonCompleted,
      addQuizResult,
      incrementDailyWords,
    }),
    [
      profile,
      tokens,
      streak,
      masteredWordIds,
      completedLessonIds,
      quizHistory,
      dailyWordsLearned,
      dailyWordsGoal,
      updateProfile,
      addTokens,
      markWordMastered,
      unmarkWordMastered,
      isWordMastered,
      completeLesson,
      isLessonCompleted,
      addQuizResult,
      incrementDailyWords,
    ]
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}
