# 🚀 GUIDE RAPIDE - PARLONSLOCAL

## ⚡ TL;DR (Résumé exécutif)

**ParlonsLocal** est une app mobile d'apprentissage du Dioula (dialecte Bambara) gamifiée. Utilisateurs créent un compte, apprennent du vocabulaire via des leçons interactives, jouent à des quiz/jeux pour gagner des jetons, et participent à une communauté mondiale.

**Tech Stack** : React Native + Expo + Firebase + TypeScript

---

## 🎯 CONCEPT PRINCIPAL

```
┌─────────────────────────────────────┐
│   UTILISATEUR LANCE L'APP            │
├─────────────────────────────────────┤
│ 1. Splash (animation 2.8s)          │
│ 2. Onboarding (3 slides)            │
│ 3. Register/Login                   │
│ 4. HOME (5 modules : Dict, Jeux,   │
│    Leçons, Vidéos, Profil)         │
│ 5. Complète activités               │
│ 6. Gagne jetons/vies/badges         │
│ 7. Progresse vers le prochain niveau│
└─────────────────────────────────────┘
```

---

## 📁 FICHIERS CLÉS À CONNAÎTRE

| Fichier | Fonction |
|---------|----------|
| `app/_layout.tsx` | Navigation racine + UserProvider |
| `app/(tabs)/index.tsx` | Écran Accueil |
| `contexts/UserContext.tsx` | État global (jetons, vies, progression) |
| `src/services/firebase.ts` | Config Firebase |
| `src/mock/dictionary.ts` | Vocabulaire Dioula (150+ mots) |
| `src/mock/lessons.ts` | Définition des leçons |
| `src/mock/premium.ts` | Contes & recettes premium |
| `constants/theme.ts` | Design system (couleurs, fonts) |
| `app/(tabs)/dictionary.tsx` | Écran dictionnaire |
| `app/(tabs)/lessons.tsx` | Écran leçons |
| `app/(tabs)/games.tsx` | Écran jeux/quiz |
| `app/lesson.tsx` | Leçon interactive détaillée |
| `app/(tabs)/profile.tsx` | Profil utilisateur |
| `components/games/MemoryGame.tsx` | Jeu Memory |
| `components/games/PuzzleGame.tsx` | Jeu Puzzle |
| `utils/audio.ts` | Text-to-speech |
| `utils/notifications.ts` | Notifications push |

---

## 💾 STRUCTURE FIRESTORE

```
parlonslocal-4f808 (Database)
│
├── users/{uid}
│   ├── pseudo, email, avatarColor, level
│   ├── tokens, hearts, streak
│   ├── masteredWordIds, completedLessonIds
│   ├── unlockedLessons, unlockedPremium
│   └── quizHistory
│
├── dictionary (collection)
│   └── doc (word)
│       ├── french, dioula, phonetic
│       ├── category, emoji, id
│       └── ...150+ docs
│
├── lessons (collection)
│   └── doc (lesson)
│       ├── title, description, icon
│       ├── category, durationMin, tokensReward
│       ├── contents[] (concept/vocab/quiz)
│       └── ...3+ docs
│
└── premium (collection)
    └── doc (conte/recette)
        ├── title, description, icon, type
        ├── cost, body
        └── ...3+ docs
```

---

## 🎮 ÉCONOMIE DU JEU

### Ressources

| Ressource | Max | Gain | Perte | Cooldown |
|-----------|-----|------|-------|----------|
| **Jetons** (🪙) | ∞ | +5-25 (leçon) +5-15 (jeu) | −50 (déblocage) −100 (premium) | — |
| **Vies** (❤️) | 5 | +1 (30 min) +5 (50 🪙) | −1 (erreur quiz) | 30 min/cœur |
| **Streak** (🔥) | ∞ | +1 (1 activité/jour) | Reset (>24h inactif) | 24h |
| **Mots maîtrisés** | ∞ | +1 (vocab complet) | — | — |

### Transactions

```
Débloquer leçon      : −50 jetons
Recharger vies (5)   : −50 jetons
Indice puzzle        : −10 jetons
Conte premium        : −100 jetons
Recette premium      : −100 jetons
Conte rare          : −150 jetons

Leçon terminée       : +15 jetons (exemple)
Quiz parfait (5/5)   : +10 jetons
Quiz bon (3-4/5)     : +5 jetons
Memory gagné         : +15 jetons
Puzzle gagné         : +10 jetons
Bienvenue (signup)   : +100 jetons (une fois)
```

---

## 🌳 ARCHITECTURE COMPOSANTS

### État Global (UserContext)

```
┌─ UserContext Provider
│  ├─ State : profile, tokens, hearts, masteredWords...
│  ├─ Effects : onAuthStateChanged, Firestore listener
│  └─ Actions : updateProfile, addTokens, completeLesson...
│
└─ useUser() hook → Accès partout dans l'app
```

### Écrans & Navigation

```
RootLayout
 ├─ Splash (2.8s animation)
 ├─ Onboarding (3 slides)
 ├─ Auth (Register/Login)
 ├─ Tabs (Bottom navigation)
 │  ├─ Home (index)
 │  ├─ Dictionary
 │  ├─ Lessons
 │  ├─ Games
 │  └─ Profile
 ├─ Lesson (modale, leçon détail)
 ├─ Premium-Content
 ├─ Videos
 ├─ Settings
 └─ Leaderboard
```

### Jeux Disponibles

```
1. Quiz Classique
   - 5 questions, 15s/question
   - Format MCQ (multiple choice)
   - Récompense : 0-10 jetons

2. Memory Game
   - 6 paires (12 cartes)
   - Français ↔ Dioula
   - Récompense : 15 jetons

3. Puzzle Game
   - 5 mots à reconstituer
   - Lettres mélangées
   - Indices payants (10 jetons)
   - Récompense : 10 jetons
```

---

## 🔐 AUTHENTIFICATION

### Flow

```
1. Utilisateur entre email + password
2. Firebase Auth.signInWithEmailAndPassword()
3. onAuthStateChanged() déclenche
4. UserContext charge profil Firestore
5. Redirection vers Tabs

// Inscription
1. Pseudo + Email + Password + Avatar (couleur)
2. Firebase Auth.createUserWithEmailAndPassword()
3. setDoc(db, 'users/{uid}', profil)
4. Jetons initiaux : 100
5. Redirection vers Tabs
```

### Tokens Persistants

```
AsyncStorage
├─ Clé : '@parlons_auth_token'
└─ Utilisé : Rester connecté entre sessions
```

---

## 📊 DONNÉES KEY-VALUE UTILISATEUR

```typescript
user = {
  // Profil
  pseudo: "Kofi Traoré",
  email: "kofi@ex.com",
  avatarColor: "#C0622F",
  level: "Débutant" | "Intermédiaire" | "Avancé" | "Maître",
  
  // Économie
  tokens: 100,
  hearts: 5,
  mistakesCount: 0,
  
  // Progression
  streak: 7,
  masteredWordIds: ["s1", "s2", "f1"],        // Set<string>
  completedLessonIds: ["l1"],                  // Set<string>
  quizHistory: [{ score: 4, total: 5, date }],
  dailyWordsLearned: 3,
  dailyWordsGoal: 10,
  
  // Déblocages
  unlockedLessons: ["l2", "l3"],
  unlockedPremium: ["p1"],
}
```

---

## 🎨 PALETTE DE COULEURS

```
🔴 Primary    : #C0622F (Terracotta - boutons, en-têtes)
🟡 Secondary  : #D4A017 (Or - accents secondaires)
⚪ Background : #FFF8F0 (Crème très claire - fond app)
⚫ Dark       : #1A0A00 (Marron noir - texte principal)
🟢 Success    : #4A7C59 (Vert - validation)
🔴 Error      : #E8453C (Rouge - erreurs)
🟤 Border     : #E0C9A6 (Beige - séparation)
⚪ Surface    : #F5E6D3 (Beige clair - cartes)
```

---

## 📱 ÉCRANS PRINCIPAUX

### 1. HOME (`/(tabs)/index.tsx`)
- Salutation Dioula (selon heure)
- Mot du jour + bouton 🔊
- Progression quotidienne (mots/10)
- Classement (lien)
- 4 modules : Dict, Jeux, Vidéos, Leçons
- Proverbe du jour

### 2. DICTIONARY (`/(tabs)/dictionary.tsx`)
- Liste complète du dictionnaire
- Filtrage par catégorie (12 catégories)
- Recherche textuelle
- Affichage : français/dioula/phonétique
- Bouton ❤️ "Maîtrisé"
- Bouton 🔊 Écouter

### 3. LESSONS (`/(tabs)/lessons.tsx`)
- List des leçons progressives
- Cartes avec : titre, durée, récompense
- Statut : Déverrouillée / Verrouillée (50 🪙)
- Clique → Leçon interactive

### 4. GAMES (`/(tabs)/games.tsx`)
- Sélection du mode : Quiz / Memory / Puzzle
- Écran de jeu (selon le mode)
- Résultats & récompenses
- Affichage des vies/jetons

### 5. PROFILE (`/(tabs)/profile.tsx`)
- Avatar + pseudo + niveau
- Jetons actuels
- Progression vers prochain niveau
- 4 stats : mots, streak, quiz, vidéos
- Badges (3 débloqués, 4 verrouillés)
- Bouton ⚙️ Paramètres
- Bouton 🚪 Déconnexion

### 6. LESSON DETAIL (`app/lesson.tsx`)
- Titre + catégorie + progression %
- Contenu séquentiel :
  - Concepts (texte informatif)
  - Vocabulaire (français/dioula/phonétique + 🔊)
  - Quiz (MCQ 3-4 options)
- Boutons : Précédent / Suivant
- À la fin : Écran de complétion + récompenses

---

## 🌍 DICTIONNAIRE

### Catégories (12)

```
1. Salutations (👋)    - Formules de politesse
2. Famille (👨‍👩‍👧)      - Parents, enfants, frères
3. Corps (🧍)          - Parties du corps
4. Nature (🌿)         - Éléments naturels
5. Animaux (🐾)        - Animaux
6. Couleurs (🎨)       - Teintes
7. Chiffres (🔢)       - Nombres
8. Actions (⚡)        - Verbes
9. Maison (🏠)         - Habitation
10. Nourriture (🍲)    - Aliments & recettes
11. Vêtements (👕)     - Habits
12. Émotions (😊)      - Sentiments

+ 4 autres (Commerce, Santé, Religion, Métiers)
```

### Exemple de mot

```
{
  id: "s1",
  french: "Bonjour (matin)",
  dioula: "I ni sogoma",
  phonetic: "i-ni-so-go-ma",
  category: "salutations",
  emoji: "☀️"
}
```

---

## 📖 LEÇONS

### Structures

```
Lesson {
  id: "l1"
  title: "Les Salutations"
  description: "Apprenez les bases..."
  icon: "👋"
  category: "Bases"
  durationMin: 3
  tokensReward: 15
  contents: [
    { type: 'concept', ... },
    { type: 'vocabulary', ... },
    { type: 'quiz', ... },
    ...
  ]
}
```

### Leçons Définies

1. **Les Salutations** (l1) - 3 min, 15 🪙
2. **La Famille** (l2) - 4 min, 20 🪙
3. **Au marché** (l3) - 5 min, 25 🪙

### Déblocage

```
Leçon 1 : Toujours accessible
Leçon 2+ : Déverrouillée si complétée la précédente OU −50 jetons
```

---

## 🏅 BADGES

### Badges Disponibles

```
✅ Débloqué :
  🏆 Premier mot
  🔥 7 jours consécutifs
  📚 100 mots maîtrisés

🔒 Verrouillé :
  🌍 Ambassadeur
  🎤 Orateur
  👑 Maître Dioula
  🤝 Ami culture
```

---

## 🎯 NIVEAUX UTILISATEUR

```
Débutant      → 0-99 mots
Intermédiaire → 100-299 mots
Avancé        → 300-499 mots
Maître        → 500+ mots

Progression visible en % sur profil
```

---

## 📢 NOTIFICATIONS

### Types

1. **Reminder Quotidien** (19h00)
   - Titre : "C'est l'heure d'apprendre ! 📚"
   - CTA : Ouvre les leçons

2. **Analytics** (en background)
   - Tracked automatiquement (screen_view, quiz_answer, etc.)

### Permissions

- Demande permission au signup
- Peut être désactivée dans Paramètres

---

## 🔊 AUDIO

### Fonctionnalités

- `speak(text, lang)` - Lit le texte à voix haute
- `stopSpeaking()` - Arrête la lecture

### Utilisé pour

- Prononciation des mots Dioula
- Lecture des catégories

### Vitesse

- Légèrement ralenti (rate: 0.9) pour meilleure compréhension
- Tonalité neutre (pitch: 1.0)

---

## 🔄 CYCLE DE VIE DE L'ACTIVITÉ

### Exemple : Utilisateur complète une leçon

```
1. Utilisateur ouvre leçon (−1 vie si erreur)
2. Remplit contenu (concept → vocab → quiz)
3. Quiz : 5 questions
4. Calcul du score
   - 5/5 → 100% ✓
   - 3-4/5 → ≥50% ✓
   - <3/5 → <50% ✗
5. Si ✓ (≥50%) :
   - Ajoute tokensReward
   - Marque comme completed
   - Déverrouille prochaine leçon
   - Increment dailyWords
6. Firestore mis à jour
7. UserContext listener reçoit changement
8. Écran affiche "Leçon complétée !" + récompenses
```

---

## 🚨 CAS LIMITES

### Quand l'utilisateur n'a 0 vies

```
- Tous les écrans de jeu → Blocage
- Message : "Plus de vies ! 💔"
- Options :
  a) Recharger (50 jetons)
  b) Attendre 30 min
  c) Plus tard (revenir plus tard)
```

### Quand l'utilisateur n'a 0 jetons

```
- Déblocage leçon → "Jetons insuffisants (besoin 50)"
- Achat premium → "Jetons insuffisants (besoin 100-150)"
- Indice puzzle → "Jetons insuffisants (besoin 10)"
```

### Erreur réseau

```
- Fallback sur mock data (dictionary/lessons/premium)
- Sync Firestore en background
- Notification utilisateur si erreur critique
```

---

## 🧪 TEST & DEBUG

### Console Logs

- Mode debug activé partout
- Logs événements Firebase : `[Analytics] Screen View: /dictionary`
- Erreurs capturées : `console.error()`

### Devtools

```bash
npm start              # Modo dev (press i pour iOS, a pour Android)
npm run web            # Modo web avec DevTools
npm run lint           # Vérifier erreurs TypeScript
```

---

## 🔒 SÉCURITÉ FIRESTORE

**Fichier** : `firestore.rules`

```
- Authentification requise
- Utilisateur ne peut lire que son profil
- Collections publiques : dictionary, lessons, premium (lecture seule)
- Écriture : Seulement admin via API/SDK
```

---

## 📊 ANALYTICS TRACKED

```
✓ screen_view       - Chaque navigation
✓ lesson_open       - Ouverture d'une leçon
✓ quiz_answer       - Réponse à un quiz
✓ jeton_spent       - Dépense de jetons
✓ level_up          - Progression de niveau
✓ badge_unlocked    - Badge déverrouillé
✓ content_purchased - Achat de contenu premium
```

---

## 🎓 POUR LES DÉVELOPPEURS

### Structure d'une page

```typescript
// app/(tabs)/example.tsx

import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS, SPACING } from '../../constants/theme';
import { useUser } from '../../contexts/UserContext';

export default function ExampleScreen() {
  const { tokens, hearts, profile } = useUser();
  
  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Titre</Text>
        {/* Contenu */}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md },
  title: { ...FONTS.screenTitle, color: COLORS.text },
});
```

### Ajouter une action

```typescript
import { useUser } from '../../contexts/UserContext';

function MyComponent() {
  const { addTokens, recordMistake } = useUser();
  
  const handleSuccess = () => {
    addTokens(10);  // +10 jetons
  };
  
  const handleError = () => {
    recordMistake();  // −1 vie
  };
}
```

### Requête Firestore

```typescript
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../src/services/firebase';

const fetchData = async () => {
  const q = query(collection(db, 'dictionary'), 
    where('category', '==', 'salutations'));
  const snapshot = await getDocs(q);
  const data = snapshot.docs.map(doc => doc.data());
};
```

---

## 🚀 PROCHAINES ÉTAPES

1. **Leaderboard global** - Top 100 apprenants
2. **Partage vidéo** - Upload communautaire
3. **Système d'amis** - Duels & collaborations
4. **Premium subscription** - Accès illimité
5. **Mode offline** - Téléchargement du contenu
6. **AI tutoring** - Feedback personnalisé
7. **Social features** - Partage d'achievements
8. **Multi-langue** - Au-delà du Dioula

---

## 📚 RESSOURCES

- **Expo Docs** : https://docs.expo.dev
- **Firebase Docs** : https://firebase.google.com/docs
- **React Native** : https://reactnative.dev
- **TypeScript** : https://www.typescriptlang.org

---

**Créé par : J-Crafters Studio — 2026**

Cette application est le fruit d'une passion pour la préservation et l'apprentissage des cultures africaines.

