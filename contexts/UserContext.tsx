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
  // Firebase
  loading: boolean;
  currentUser: User | null;
  // Profil
  profile: UserProfile;
// ...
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
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, onSnapshot, updateDoc } from 'firebase/firestore';
import { auth, db } from '../src/services/firebase';
import { COLORS } from '../constants/theme';
import { registerForPushNotificationsAsync, scheduleDailyReminder } from '../utils/notifications';

// ... (Interfaces restent identiques)

export function UserProvider({ children }: { children: React.ReactNode }) {
  // ── State Firebase ──
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // ── State Applicatif ──
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [tokens, setTokens] = useState(0);
  const [hearts, setHearts] = useState(5);
  const [mistakesCount, setMistakesCount] = useState(0);
  const [lastHeartLossTime, setLastHeartLossTime] = useState<string | null>(null);
  
  const [streak, setStreak] = useState(0);
  const [masteredWordIds, setMasteredWordIds] = useState<Set<string>>(new Set());
  const [completedLessonIds, setCompletedLessonIds] = useState<Set<string>>(new Set());
  const [quizHistory, setQuizHistory] = useState<QuizResult[]>([]);
  const [dailyWordsLearned, setDailyWordsLearned] = useState(0);
  const [dailyWordsGoal] = useState(10);
  const [unlockedLessons, setUnlockedLessons] = useState<string[]>([]);
  const [unlockedPremium, setUnlockedPremium] = useState<string[]>([]);

  // ── 1. Écouteur d'Authentification ──
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      if (!user) {
        setLoading(false);
        // Optionnel : Reset le state si déconnecté
      }
    });
    return unsubscribe;
  }, []);

  // ── 2. Écouteur Firestore (Temps Réel) ──
  useEffect(() => {
    if (!currentUser) return;

    const userDocRef = doc(db, 'users', currentUser.uid);
    const unsubscribe = onSnapshot(userDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setProfile({
          pseudo: data.pseudo || '',
          email: data.email || '',
          avatarColor: data.avatarColor || COLORS.primary,
          level: data.level || 'Débutant',
        });
        setTokens(data.tokens || 0);
        setHearts(data.hearts ?? 5);
        setMistakesCount(data.mistakesCount || 0);
        setLastHeartLossTime(data.lastHeartLossTime || null);
        setStreak(data.streak || 0);
        setUnlockedLessons(data.unlockedLessons || []);
        setUnlockedPremium(data.unlockedPremium || []);
        // Note: Pour les Sets, on transforme l'array Firestore en Set
        setMasteredWordIds(new Set(data.masteredWordIds || []));
        setCompletedLessonIds(new Set(data.completedLessonIds || []));
        setQuizHistory(data.quizHistory || []);

        // ── 3. Logique de Streak (Série) ──
        const now = new Date();
        const todayStr = now.toISOString().split('T')[0]; // YYYY-MM-DD
        const lastActiveDate = data.lastActiveDate || '';

        if (lastActiveDate !== todayStr) {
          const lastDate = new Date(lastActiveDate);
          const diffTime = now.getTime() - lastDate.getTime();
          const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

          if (diffDays === 1) {
            // Jour consécutif
            updateDoc(userDocRef, { 
              streak: (data.streak || 0) + 1,
              lastActiveDate: todayStr 
            });
          } else if (diffDays > 1 || !lastActiveDate) {
            // Interruption ou premier jour
            updateDoc(userDocRef, { 
              streak: 1,
              lastActiveDate: todayStr 
            });
          }
        }
      }
      setLoading(false);
    }, (error) => {
      console.error("Erreur Firestore:", error);
      setLoading(false);
    });

    return unsubscribe;
  }, [currentUser]);

  // ── 4. Gestion des Notifications ──
  useEffect(() => {
    if (!currentUser) return;

    const setupNotifications = async () => {
      const token = await registerForPushNotificationsAsync();
      if (token) {
        updateFirestore({ pushToken: token });
      }
      // Planifier un rappel par défaut à 19h
      scheduleDailyReminder(19, 0);
    };

    setupNotifications();
  }, [currentUser]);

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

  const updateFirestore = async (updates: any) => {
    if (!currentUser) return;
    try {
      await updateDoc(doc(db, 'users', currentUser.uid), updates);
    } catch (error) {
      console.error("Erreur de mise à jour Firestore:", error);
    }
  };

  // ── Actions ──
  const updateProfile = useCallback((updates: Partial<UserProfile>) => {
    updateFirestore(updates);
  }, [currentUser]);

  const addTokens = useCallback((amount: number) => {
    updateFirestore({ tokens: tokens + amount });
  }, [currentUser, tokens]);

  const spendTokens = useCallback((amount: number) => {
    if (tokens >= amount) {
      updateFirestore({ tokens: tokens - amount });
      return true;
    }
    return false;
  }, [currentUser, tokens]);

  const recordMistake = useCallback(() => {
    const nextMistakes = mistakesCount + 1;
    if (nextMistakes >= 3) {
      updateFirestore({ 
        mistakesCount: 0, 
        hearts: Math.max(0, hearts - 1) 
      });
    } else {
      updateFirestore({ mistakesCount: nextMistakes });
    }
  }, [currentUser, mistakesCount, hearts]);

  const buyHearts = useCallback(() => {
    if (tokens >= 50) {
      updateFirestore({ 
        tokens: tokens - 50, 
        hearts: 5, 
        mistakesCount: 0,
        lastHeartLossTime: null 
      });
      return true;
    }
    return false;
  }, [currentUser, tokens]);

  const markWordMastered = useCallback((wordId: string) => {
    if (masteredWordIds.has(wordId)) return;
    const nextWords = Array.from(masteredWordIds);
    nextWords.push(wordId);
    updateFirestore({ 
      masteredWordIds: nextWords,
      tokens: tokens + 2 
    });
  }, [currentUser, masteredWordIds, tokens]);

  const unmarkWordMastered = useCallback((wordId: string) => {
    if (!masteredWordIds.has(wordId)) return;
    const nextWords = Array.from(masteredWordIds).filter(id => id !== wordId);
    updateFirestore({ masteredWordIds: nextWords });
  }, [currentUser, masteredWordIds]);

  const isWordMastered = useCallback(
    (wordId: string) => masteredWordIds.has(wordId),
    [masteredWordIds]
  );

  const completeLesson = useCallback((lessonId: string) => {
    if (completedLessonIds.has(lessonId)) return;
    const nextLessons = Array.from(completedLessonIds);
    nextLessons.push(lessonId);
    updateFirestore({ 
      completedLessonIds: nextLessons,
      tokens: tokens + 5 
    });
  }, [currentUser, completedLessonIds, tokens]);

  const isLessonCompleted = useCallback(
    (lessonId: string) => completedLessonIds.has(lessonId),
    [completedLessonIds]
  );

  const addQuizResult = useCallback((score: number, total: number) => {
    const newResult = { score, total, date: new Date().toISOString() };
    updateFirestore({ 
      quizHistory: [...quizHistory, newResult] 
    });
  }, [currentUser, quizHistory]);

  const incrementDailyWords = useCallback(() => {
    setDailyWordsLearned(prev => prev + 1); // Reste local pour l'instant (session)
  }, []);

  const unlockLesson = useCallback((lessonId: string) => {
    if (tokens >= 50) {
      const nextUnlocked = [...unlockedLessons, lessonId];
      updateFirestore({ 
        tokens: tokens - 50, 
        unlockedLessons: nextUnlocked 
      });
    }
  }, [currentUser, tokens, unlockedLessons]);

  const buyPremium = useCallback((premiumId: string, cost: number) => {
    if (tokens >= cost) {
      const nextPremium = [...unlockedPremium, premiumId];
      updateFirestore({ 
        tokens: tokens - cost, 
        unlockedPremium: nextPremium 
      });
      return true;
    }
    return false;
  }, [currentUser, tokens, unlockedPremium]);

  // ── Valeur du Context ──
  const value = useMemo<UserContextType>(
    () => ({
      // State
      loading,
      currentUser,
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
