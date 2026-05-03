// contexts/UserContext.tsx
// ParlonsLocal — State global partagé entre tous les écrans
// J-Crafters Studio — 2026

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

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
  // Progression & Économie
  tokens: number;
  hearts: number;
  mistakesCount: number;
  lastHeartLossTime: string | null;
  streak: number;
  masteredWordIds: Set<string>;
  completedLessonIds: Set<string>;
  quizHistory: QuizResult[];
  dailyWordsLearned: number;
  dailyWordsGoal: number;
  unlockedLessons: string[];
  unlockedPremium: string[];
}

export interface UserActions {
  // Profil
  updateProfile: (updates: Partial<UserProfile>) => void;
  // Économie & Vies
  addTokens: (amount: number) => void;
  spendTokens: (amount: number) => boolean;
  recordMistake: () => void;
  buyHearts: () => boolean;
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
  unlockLesson: (lessonId: string) => void;
  buyPremium: (premiumId: string, cost: number) => boolean;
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
  const [hearts, setHearts] = useState(5);
  const [mistakesCount, setMistakesCount] = useState(0);
  const [lastHeartLossTime, setLastHeartLossTime] = useState<string | null>(null);
  
  const [streak] = useState(7);
  const [masteredWordIds, setMasteredWordIds] = useState<Set<string>>(new Set());
  const [completedLessonIds, setCompletedLessonIds] = useState<Set<string>>(new Set());
  const [quizHistory, setQuizHistory] = useState<QuizResult[]>([]);
  const [dailyWordsLearned, setDailyWordsLearned] = useState(3);
  const [dailyWordsGoal] = useState(10);
  const [unlockedLessons, setUnlockedLessons] = useState<string[]>(['l1']);
  const [unlockedPremium, setUnlockedPremium] = useState<string[]>([]);

  // ── Logique de Régénération des Vies (30 min) ──
  useEffect(() => {
    // Si on a toutes nos vies, on arrête le chrono
    if (hearts >= 5) {
      if (lastHeartLossTime !== null) setLastHeartLossTime(null);
      return;
    }

    // Si on a perdu des vies mais qu'on n'a pas de temps de départ (ne devrait pas arriver)
    if (!lastHeartLossTime) return;

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const lossTime = new Date(lastHeartLossTime).getTime();
      const diffMinutes = (now - lossTime) / (1000 * 60);

      if (diffMinutes >= 30) {
        setHearts(prev => Math.min(prev + 1, 5));
        setLastHeartLossTime(new Date().toISOString());
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [hearts, lastHeartLossTime]);

  // ── Actions ──
  const updateProfile = useCallback((updates: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...updates }));
  }, []);

  const addTokens = useCallback((amount: number) => {
    setTokens((prev) => prev + amount);
  }, []);

  const spendTokens = useCallback((amount: number) => {
    let success = false;
    setTokens((prev) => {
      if (prev >= amount) {
        success = true;
        return prev - amount;
      }
      return prev;
    });
    return success;
  }, []);

  const recordMistake = useCallback(() => {
    setMistakesCount((prev) => {
      const next = prev + 1;
      if (next >= 3) {
        setHearts((h) => Math.max(0, h - 1));
        return 0; // Reset les fautes
      }
      return next;
    });
  }, []);

  // Déclencher le chrono dès qu'on perd une vie (si le chrono n'est pas déjà actif)
  useEffect(() => {
    if (hearts < 5 && !lastHeartLossTime) {
      setLastHeartLossTime(new Date().toISOString());
    }
  }, [hearts, lastHeartLossTime]);

  const buyHearts = useCallback(() => {
    let success = false;
    setTokens((prev) => {
      if (prev >= 50) {
        success = true;
        setHearts(5);
        setLastHeartLossTime(null);
        setMistakesCount(0);
        return prev - 50;
      }
      return prev;
    });
    return success;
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

  const unlockLesson = useCallback((lessonId: string) => {
    if (spendTokens(50)) {
      setUnlockedLessons((prev) => [...prev, lessonId]);
    }
  }, [spendTokens]);

  const buyPremium = useCallback((premiumId: string, cost: number) => {
    if (spendTokens(cost)) {
      setUnlockedPremium((prev) => [...prev, premiumId]);
      return true;
    }
    return false;
  }, [spendTokens]);

  // ── Valeur du Context ──
  const value = useMemo<UserContextType>(
    () => ({
      // State
      profile,
      tokens,
      hearts,
      mistakesCount,
      lastHeartLossTime,
      streak,
      masteredWordIds,
      completedLessonIds,
      quizHistory,
      dailyWordsLearned,
      dailyWordsGoal,
      unlockedLessons,
      unlockedPremium,
      // Actions
      updateProfile,
      addTokens,
      spendTokens,
      recordMistake,
      buyHearts,
      markWordMastered,
      unmarkWordMastered,
      isWordMastered,
      completeLesson,
      isLessonCompleted,
      addQuizResult,
      incrementDailyWords,
      unlockLesson,
      buyPremium,
    }),
    [
      profile,
      tokens,
      hearts,
      mistakesCount,
      lastHeartLossTime,
      streak,
      masteredWordIds,
      completedLessonIds,
      quizHistory,
      dailyWordsLearned,
      dailyWordsGoal,
      updateProfile,
      addTokens,
      spendTokens,
      recordMistake,
      buyHearts,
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
