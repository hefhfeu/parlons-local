# 📚 DOCUMENTATION COMPLÈTE - PARLONSLOCAL

## Vue d'ensemble générale

**ParlonsLocal** est une application mobile d'apprentissage des langues spécialisée dans l'enseignement du Dioula (une variante du Bambara). L'application a été développée avec **Expo** (un framework React Native) et cible les plateformes iOS, Android et Web.

### Objectif principal
L'application offre une expérience gamifiée pour apprendre le vocabulaire Dioula, explorer la culture malinké et partager des contenus culturels dans une communauté interactive.

### Identité de la marque
- **Nom** : ParlonsLocal
- **Slogan** : "Apprends, Partage, Vis la culture Malinké"
- **Couleur primaire** : #C0622F (Terracotta - représentant la terre africaine)
- **Couleur secondaire** : #D4A017 (Or - représentant la richesse culturelle)
- **Design** : Chaleureux, inclusif, inspiré par la culture malinké

---

## 📱 ARCHITECTURE GÉNÉRALE

### Stack Technologique
```
Frontend: React Native + Expo Router (navigation file-based)
Backend: Firebase (Firestore + Authentication + Storage + Analytics)
Langage: TypeScript
UI Components: React Native built-in + Expo Icons
Animation: React Native Reanimated
Audio: expo-speech (text-to-speech)
Notifications: expo-notifications
```

### Structure des dossiers

```
ParlonsLocal/
├── app/                          # Écrans et navigation (Expo Router)
│   ├── _layout.tsx              # Layout racine avec UserProvider
│   ├── splash.tsx               # Écran de démarrage animé
│   ├── onboarding.tsx           # Présentation 3 slides
│   ├── login.tsx                # Connexion Firebase
│   ├── register.tsx             # Inscription Firebase
│   ├── lesson.tsx               # Écran de leçon interactive
│   ├── videos.tsx               # Vidéos YouTube intégrées
│   ├── premium-content.tsx      # Contes et recettes premium
│   ├── settings.tsx             # Paramètres utilisateur
│   ├── modal.tsx                # Modal générique
│   ├── leaderboard.tsx          # Classement mondial
│   └── (tabs)/                  # Navigation bottom-tab
│       ├── _layout.tsx          # Tabs layout
│       ├── index.tsx            # Accueil (Home)
│       ├── dictionary.tsx       # Dictionnaire
│       ├── lessons.tsx          # Leçons progressives
│       ├── games.tsx            # Quiz + Mini-jeux
│       └── profile.tsx          # Profil utilisateur
├── components/                  # Composants réutilisables
│   ├── external-link.tsx
│   ├── haptic-tab.tsx
│   ├── parallax-scroll-view.tsx
│   ├── themed-text.tsx
│   ├── themed-view.tsx
│   ├── games/
│   │   ├── MemoryGame.tsx      # Jeu Memory (paires français-dioula)
│   │   └── PuzzleGame.tsx      # Jeu Puzzle (réordonner les lettres)
│   └── ui/
│       └── Composants UI génériques
├── contexts/
│   └── UserContext.tsx          # État global utilisateur
├── constants/
│   └── theme.ts                 # Design system (couleurs, polices, espaces)
├── hooks/
│   ├── use-color-scheme.ts
│   ├── use-color-scheme.web.ts
│   └── use-theme-color.ts
├── src/
│   ├── services/
│   │   └── firebase.ts          # Initialisation Firebase
│   └── mock/
│       ├── dictionary.ts        # Vocabulaire Dioula
│       ├── lessons.ts           # Définition des leçons
│       └── premium.ts           # Contes et recettes
├── utils/
│   ├── audio.ts                 # Text-to-speech (expo-speech)
│   └── notifications.ts         # Notifications push et rappels
├── constants/
│   └── theme.ts                 # Design system
├── assets/
│   └── images/                  # Logos, icônes, images
├── scripts/
│   ├── fetch-data.mjs           # Scripts de migration
│   ├── migrate-dictionary.ts
│   ├── migrate-videos.ts
│   └── reset-project.js
├── app.json                     # Config Expo
├── package.json                 # Dépendances npm
├── tsconfig.json                # Config TypeScript
└── firestore.rules              # Règles de sécurité Firestore
```

---

## 🔐 AUTHENTIFICATION & UTILISATEUR

### Système d'authentification
- **Provider** : Firebase Authentication
- **Méthodes** :
  - Email + Mot de passe
  - (Futur) Connexion Google
- **Persistance** : AsyncStorage (rester connecté entre les sessions)

### Flux d'authentification

```
1. Utilisateur lance l'app
   ↓
2. Splash Screen (animation 2.8s)
   ↓
3. Vérification Firebase Auth
   ├─ Si connecté → Tabs (accueil)
   └─ Si non connecté → Onboarding (3 slides)
   ↓
4. Onboarding → Clique "Commencer"
   ↓
5. Écran Register (créer compte)
   - Champs : Pseudo, Email, Mot de passe (min 6 chars), Avatar (5 couleurs)
   - Création dans Firebase Auth
   - Création du document utilisateur dans Firestore
   - Bonus : 100 jetons de bienvenue
   ↓
6. Redirection vers Tabs (accueil)
```

### UserContext - État global

**Types d'état** :

```typescript
// Profil utilisateur
profile: {
  pseudo: string;           // Nom d'utilisateur
  email: string;
  avatarColor: string;      // Couleur choisie au signup
  level: 'Débutant' | 'Intermédiaire' | 'Avancé' | 'Maître';
}

// Économie de jeu (jetons et vies)
tokens: number;             // Monnaie virtuelle
hearts: number;             // Vies (max 5, cooldown 30 min)
mistakesCount: number;      // Erreurs comptabilisées

// Progression
streak: number;             // Jours consécutifs
masteredWordIds: Set<string>;      // Mots maîtrisés
completedLessonIds: Set<string>;   // Leçons complétées
quizHistory: QuizResult[];         // Historique des quiz
dailyWordsLearned: number;         // Mots appris aujourd'hui
dailyWordsGoal: number;            // Objectif quotidien (10 mots)

// Contenus débloqués
unlockedLessons: string[];   // Leçons payantes débloquées
unlockedPremium: string[];   // Contes/recettes premium achetées
```

**Fonctions principales** :

```typescript
// Profil
updateProfile(updates) → Met à jour les infos utilisateur

// Économie
addTokens(amount) → Ajoute des jetons
spendTokens(amount) → Dépense des jetons (retourne true si succès)
recordMistake() → Enregistre une erreur (−1 vie)
buyHearts() → Achète 5 vies (50 jetons)

// Mots
markWordMastered(wordId) → Marque un mot comme maîtrisé
unmarkWordMastered(wordId)
isWordMastered(wordId) → Vérifie si maîtrisé

// Leçons
completeLesson(lessonId)
isLessonCompleted(lessonId)
unlockLesson(lessonId) → Déverrouille une leçon (50 jetons)

// Quiz & Progression
addQuizResult(score, total)
incrementDailyWords()
buyPremium(premiumId, cost) → Achète contenu premium
```

### Données persistées dans Firestore

Collection `users/{uid}`:
```json
{
  "pseudo": "Kofi Traoré",
  "email": "kofi@exemple.com",
  "avatarColor": "#C0622F",
  "level": "Débutant",
  "tokens": 100,
  "hearts": 5,
  "streak": 0,
  "masteredWordIds": [],
  "completedLessonIds": [],
  "quizHistory": [],
  "unlockedLessons": [],
  "unlockedPremium": [],
  "createdAt": "2026-01-15T10:30:00Z"
}
```

---

## 📚 VOCABULAIRE & DICTIONNAIRE

### Structure des données

Les mots sont stockés dans Firestore (`collection: dictionary`) et mocké localement dans `src/mock/dictionary.ts`.

```typescript
type WordItem = {
  id: string;                // Identifiant unique
  french: string;            // Traduction française
  dioula: string;            // Mot en Dioula
  phonetic: string;          // Prononciation (ex: "i-ni-so-go-ma")
  category: string;          // Catégorie (salutations, famille, etc.)
  emoji: string;             // Emoji représentant le mot
}
```

### Catégories disponibles

```
1. Salutations (👋)  → I ni sogoma, I ni tile, I ni wula, etc.
2. Famille (👨‍👩‍👧)     → Père (Monké), Mère (Ouoloba), Enfant (Dén), etc.
3. Corps (🧍)         → Bouche (Da), Bras (Bolo), Cheveu (Kounsi)
4. Nature (🌿)        → Ciel, Soleil, Pluie, Eau, Terre, Lune
5. Animaux (🐾)       → Cheval (Sô), Chèvre (Bâ), Chien (Oulou), Lion (Diara)
6. Couleurs (🎨)      → Blanc (Diéman), Noir (Finman), Rouge (Blé)
7. Chiffres (🔢)      → Un (Kèlén), Deux (Fila), Cinq (Dourou)
8. Actions (⚡)       → Aimer (Dia), Aller (Ta), Parler (Kouma), etc.
9. Maison (🏠)        → Maison (So), Village (Dougou)
10. Nourriture (🍲)   → Viande (Sogo), Riz (Malo), Poisson (Diégué)
11. Vêtements (👕)    → Habit (Fani), Pantalon, Chaussure
12. Émotions (😊)     → Peur (Siran), Joie (Nisondiya), Colère (Dimin)

... + 4 autres catégories (Commerce, Santé, Religion, Métiers)
```

### Écran Dictionnaire

**Localisation** : `app/(tabs)/dictionary.tsx`

**Fonctionnalités** :
1. **Liste complète** : Affiche tous les mots du dictionnaire
2. **Filtrage par catégorie** : Sélectionner une ou plusieurs catégories
3. **Recherche** : Recherche textuelle (français/dioula/phonétique)
4. **Prononciation** : Bouton 🔊 pour écouter le mot (expo-speech)
5. **Marquer comme maîtrisé** : Cœur plein/vide
6. **Vue détaillée** : Tous les détails du mot

**Données sources** :
- Mock local : `src/mock/dictionary.ts` (150+ mots)
- Firestore : Collection `dictionary` (synchronisable)

---

## 📖 LEÇONS INTERACTIVES

### Structure d'une leçon

```typescript
type Lesson = {
  id: string;
  title: string;            // Ex: "Les Salutations"
  description: string;      // Courte description
  icon: string;             // Emoji représentant la leçon
  category: string;         // Ex: "Bases", "Vocabulaire", "Pratique"
  durationMin: number;      // Durée estimée
  tokensReward: number;     // Jetons gagnés à la complétion
  contents: LessonContent[];
}

type LessonContent = {
  id: string;
  type: 'concept' | 'vocabulary' | 'quiz';
  title: string;
  content: string;          // Explication ou question
  dioula?: string;
  french?: string;
  phonetic?: string;
  options?: string[];       // Pour quiz
  correctAnswer?: string;   // Pour quiz
}
```

### Leçons prédéfinies

1. **Les Salutations** (l1)
   - Concept : Importance de la salutation
   - 3 vocabulaires : Matin, Après-midi, Soir
   - 2 quiz

2. **La Famille** (l2)
   - 3 vocabulaires : Père, Mère, Enfant
   - 2 quiz

3. **Au marché** (l3)
   - Vocabulaire du commerce et des achats
   - Quiz pratiques

### Écran Leçon Interactive

**Localisation** : `app/lesson.tsx`

**Flux** :
```
1. Utilisateur appuie sur une leçon
2. Chargement depuis Firestore
3. Affichage du 1er contenu (concept/vocab/quiz)
4. Navigation séquentielle (Suivant/Précédent)
5. Barre de progression en haut
6. À la fin : Écran de complétion avec récompenses
```

**Mécanique** :
- **Concept** : Texte informatif avec bouton "Compris ✓"
- **Vocabulaire** : Affiche français/dioula/phonétique + bouton 🔊
- **Quiz** : 3-4 options, réponse correcte gagne des points
- **Erreur dans un quiz** : −1 vie, pas de points
- **Complétion** :
  - ≥50% réussite aux quiz → Récompense complète (jetons + déblocage)
  - <50% → Pas de récompense, progression comptabilisée

**État global** :
- Vies (5 max, −1 par erreur)
- Jetons gagnés à la fin
- Leçon marquée comme complétée
- Progression quotidienne mise à jour

---

## 🎮 JEUX & QUIZ

### 1. Quiz Classique

**Localisation** : `app/(tabs)/games.tsx`

**Mécanique** :
- 5 questions par quiz
- Temps limite : 15 secondes par question
- Format : 1 mot Dioula + 3-4 options de réponses (français/dioula)
- Options supprimées possible (indice = 10 jetons)

**Scoring** :
- 5/5 correctes → +10 jetons
- 3-4/5 → +5 jetons
- <3/5 → 0 jetons

**Erreurs** :
- Mauvaise réponse → −1 vie
- Pas de réponse dans les 15s → −1 vie automatiquement

### 2. Jeu Memory

**Localisation** : `components/games/MemoryGame.tsx`

**Mécanique** :
- 6 paires (12 cartes) : français/dioula appairées
- Retourner 2 cartes et les associer
- Si correct → paires restent retournées
- Si erreur → cartes se retournent après 1s

**Récompense** : +15 jetons si toutes les paires trouvées

**UI** :
- Grille 3x4
- Affichage du nombre de paires trouvées
- Bouton "Quitter"

### 3. Jeu Puzzle

**Localisation** : `components/games/PuzzleGame.tsx`

**Mécanique** :
- 5 mots à reconstituer
- Lettres mélangées en bas
- Glisser les lettres dans la zone de réponse
- Indice possible : +1 lettre (10 jetons)
- Mot dioula affiché en haut, français en aide

**Récompense** : +10 jetons si tous les mots trouvés

**UI** :
- Zone de réponse en haut
- Zone des lettres disponibles en bas
- Indicateur de progression (Mot X/5)

---

## 🏠 ÉCRAN D'ACCUEIL (HOME)

**Localisation** : `app/(tabs)/index.tsx`

**Sections** :

1. **En-tête personnalisé**
   - Salutation Dioula (selon l'heure)
   - Avatar avec pseudo
   - Affichage des jetons actuels

2. **Mot du Jour**
   - Mot Dioula + Traduction
   - Prononciation
   - Bouton 🔊 Écouter

3. **Progression quotidienne**
   - Barre de progression (mots appris/objectif : 10)

4. **Classement Mondial**
   - Lien vers la page leaderboard

5. **Modules d'action**
   - Dictionnaire (🔗 explore)
   - Jeux (🔗 jouer)
   - Vidéos (🔗 découvrir)
   - Leçons (🔗 apprendre)

6. **Proverbe du jour**
   - Citation Malinké inspirante

---

## 👤 PROFIL UTILISATEUR

**Localisation** : `app/(tabs)/profile.tsx`

**Affichage** :

1. **En-tête**
   - Avatar (initiale + couleur)
   - Pseudo
   - Niveau actuel (Débutant/Intermédiaire/Avancé/Maître)

2. **Jetons culturels**
   - Nombre total de jetons
   - Info : +2 par mot maîtrisé

3. **Progression vers le prochain niveau**
   - Barre (X mots / Y mots nécessaires)
   - Seuils : 100 (Débutant→Intermédiaire), 300, 500

4. **Statistiques**
   - Mots appris
   - Jours consécutifs (streak)
   - Quiz complétés
   - Vidéos publiées (toujours 0 en mock)

5. **Badges de réussite**
   - 🏆 Premier mot (débloqué)
   - 🔥 7 jours consécutifs (débloqué)
   - 📚 100 mots maîtrisés (débloqué)
   - 🌍 Ambassadeur (verrouillé)
   - 🎤 Orateur (verrouillé)
   - 👑 Maître Dioula (verrouillé)
   - 🤝 Ami culture (verrouillé)

6. **Boutons**
   - ⚙️ Paramètres
   - Se déconnecter

---

## 💎 CONTENU PREMIUM

**Localisation** : `app/premium-content.tsx` + `src/mock/premium.ts`

### Système Premium

**Types de contenu** :
1. **Contes traditionnels** (Contes)
2. **Recettes culturelles** (Recette)

### Contes inclus

```
1. "L'Araignée et l'Hyène" (🕷️)
   - Conte de sagesse sur la ruse vs la force
   - Coût : 100 jetons

2. "Le secret du Riz Gras" (🥘)
   - Recette traditionnelle avec vocabulaire culinaire
   - Coût : 100 jetons

3. "Le Lièvre et le Lion" (🐇)
   - Conte classique africain
   - Coût : 150 jetons
```

### Écran Premium Content

- Liste scrollable de contenu premium
- Chaque item : Titre, description, icône, prix
- Clic → Dialog de confirmation d'achat
- Si acheté → Affiche le contenu complet
- Sauvegarde des achats dans `unlockedPremium`

---

## 🎥 VIDÉOS YOUTUBE

**Localisation** : `app/videos.tsx`

**Fonctionnalité** :
- Intégration YouTube via `react-native-youtube-iframe`
- Liste de vidéos culturelles Dioula
- Lecture directement dans l'app
- Contenu partagé par la communauté

**Note** : À développer - actuellement écran de placeholder

---

## 🎨 DESIGN SYSTEM

**Fichier** : `constants/theme.ts`

### Couleurs

```typescript
COLORS = {
  primary: '#C0622F',        // Terracotta - Couleur principale
  secondary: '#D4A017',      // Or - Accents
  dark: '#1A0A00',           // Marron très foncé - Texte principal
  background: '#FFF8F0',     // Crème très claire - Fond
  surface: '#F5E6D3',        // Beige - Surfaces
  surfaceLight: '#FEF3E8',   // Crème plus claire
  success: '#4A7C59',        // Vert - Succès/Validation
  error: '#E8453C',          // Rouge - Erreurs
  border: '#E0C9A6',         // Beige foncé - Bordures
  text: '#1A0A00',           // Texte principal
  textMuted: '#888780',      // Texte secondaire
  textLight: '#B4B2A9',      // Texte très clair
  white: '#FFFFFF',
  black: '#000000',
}
```

### Typographie

```typescript
FONTS = {
  appTitle:     { fontSize: 36, fontWeight: '700', fontFamily: 'Georgia' }
  screenTitle:  { fontSize: 22, fontWeight: '700' }
  sectionTitle: { fontSize: 18, fontWeight: '600' }
  body:         { fontSize: 14, fontWeight: '400', lineHeight: 22 }
  wordDioula:   { fontSize: 18, fontWeight: '700', fontFamily: 'Georgia' }
  phonetic:     { fontSize: 12, fontWeight: '400', fontStyle: 'italic' }
  label:        { fontSize: 11, fontWeight: '400' }
  caption:      { fontSize: 10, fontWeight: '400' }
}
```

### Espacement

```typescript
SPACING = {
  xs: 4,     // Très petit
  sm: 8,     // Petit
  md: 16,    // Standard
  lg: 24,    // Grand
  xl: 32,    // Très grand
  xxl: 48,   // Extra
}
```

### Border Radius

```typescript
RADIUS = {
  sm: 8,      // Petits coins
  md: 12,     // Standard
  lg: 16,     // Grands
  xl: 24,     // Très grands
  full: 50,   // Circulaire
}
```

### Ombres

```typescript
SHADOWS = {
  card: {                  // Ombres légères pour cartes
    shadowColor: '#1A0A00',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.10,
    shadowRadius: 8,
    elevation: 4
  },
  modal: {                 // Ombres fortes pour modals
    shadowColor: '#1A0A00',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 10
  }
}
```

### Gradients

```typescript
GRADIENTS = {
  splash: ['#C0622F', '#D4A017', '#F4A460'],  // Splash screen
  card: ['#FFF8F0', '#F5E6D3'],               // Cartes
  dark: ['#1A0A00', '#2D1200'],               // Dark mode
}
```

---

## 🔊 AUDIO & NOTIFICATIONS

### Text-to-Speech

**Fichier** : `utils/audio.ts`

```typescript
speak(text, lang = 'fr')  // Lit le texte à voix haute
stopSpeaking()             // Arrête la lecture
```

**Utilisé pour** :
- Prononciation des mots Dioula
- Lectures des noms de catégories

### Notifications Push

**Fichier** : `utils/notifications.ts`

**Fonctionnalités** :
- Enregistrement pour notifications push (Expo)
- Rappel quotidien (19h00 par défaut)
- Titre : "C'est l'heure d'apprendre ! 📚"
- CTA : Clique pour ouvrir les leçons

**Gestion** :
```typescript
registerForPushNotificationsAsync()  // Inscription push
scheduleDailyReminder(hour, minute)  // Programme un rappel
```

---

## 🔥 SYSTÈME D'ÉCONOMIE (GAMIFICATION)

### Ressources du jeu

#### 1. Jetons (🪙)

**Utilisation** :
- Bonus de bienvenue : +100 jetons
- Leçon complétée : +5 à +25 jetons (selon la récompense)
- Quiz réussi : +5 à +10 jetons
- Jeu Memory gagné : +15 jetons
- Jeu Puzzle gagné : +10 jetons

**Dépense** :
- Débloquer une leçon : −50 jetons
- Acheter premium (conte) : −100 à −150 jetons
- Indice dans Puzzle Game : −10 jetons
- Recharger les vies : −50 jetons (5 vies)

**Stockage** : Incrémental dans Firestore `users.tokens`

#### 2. Vies (❤️ Hearts)

**Mécanique** :
- Max : 5 vies
- Perte : −1 per erreur de quiz ou leçon
- Récupération : +1 après 30 minutes d'attente OU +5 pour 50 jetons
- Bloquant : Vies = 0 = Impossible de jouer aux leçons/jeux

**Affichage** : Cœurs pleins/vides dans les header

#### 3. Streak (Jours consécutifs) 🔥

**Fonctionnement** :
- Incrémente de 1 si l'utilisateur complète ≥1 leçon/jeu par jour
- Se réinitialise à 0 après 24h sans activité
- Visible sur le profil et l'accueil

**Récompense** :
- Badge "7 jours" débloqué à streak = 7

---

## 📊 DONNÉES & FIREBASE

### Collections Firestore

#### 1. `users/{uid}`
```json
{
  "pseudo": "Kofi Traoré",
  "email": "kofi@example.com",
  "avatarColor": "#C0622F",
  "level": "Débutant",
  "tokens": 100,
  "hearts": 5,
  "mistakesCount": 0,
  "streak": 0,
  "masteredWordIds": ["s1", "s2"],
  "completedLessonIds": ["l1"],
  "quizHistory": [
    { "score": 4, "total": 5, "date": "2026-01-15" }
  ],
  "dailyWordsLearned": 3,
  "unlockedLessons": [],
  "unlockedPremium": [],
  "createdAt": "2026-01-15T10:30:00Z"
}
```

#### 2. `dictionary` (Tous les mots)
```json
{
  "id": "s1",
  "french": "Bonjour (matin)",
  "dioula": "I ni sogoma",
  "phonetic": "i-ni-so-go-ma",
  "category": "salutations",
  "emoji": "☀️"
}
```

#### 3. `lessons` (Leçons définies)
```json
{
  "id": "l1",
  "title": "Les Salutations",
  "description": "Apprenez les bases...",
  "icon": "👋",
  "category": "Bases",
  "durationMin": 3,
  "tokensReward": 15,
  "contents": [
    {
      "id": "c1_1",
      "type": "concept",
      "title": "Le principe...",
      "content": "..."
    },
    ...
  ]
}
```

#### 4. `premium` (Contenu premium)
```json
{
  "id": "p1",
  "title": "L'Araignée et l'Hyène",
  "description": "Un conte traditionnel...",
  "icon": "🕷️",
  "type": "Conte",
  "cost": 100,
  "body": "Il était une fois..."
}
```

### Analytics

**Événements trackés** :
- `screen_view` : Chaque fois qu'on accède à un écran
- `lesson_open` : Ouverture d'une leçon
- `quiz_answer` : Réponse à un quiz
- `jeton_spent` : Dépense de jetons
- Etc.

---

## 🧭 NAVIGATION (Expo Router)

### Structure de navigation

```
RootLayout (_layout.tsx)
├─ UserProvider (contexte global)
└─ Stack Navigation (sans header)
   ├─ splash          → Écran de démarrage
   ├─ onboarding      → 3 slides présentation
   ├─ register        → Inscription
   ├─ login           → Connexion
   ├─ (tabs)          → Bottom tab navigation
   │  ├─ index        → Accueil
   │  ├─ dictionary   → Dictionnaire
   │  ├─ lessons      → Leçons
   │  ├─ games        → Jeux & Quiz
   │  └─ profile      → Profil
   ├─ lesson          → Détail leçon (modale)
   ├─ premium-content → Détail contenu premium
   ├─ videos          → Liste vidéos
   ├─ settings        → Paramètres utilisateur
   ├─ modal           → Modal générique
   └─ leaderboard     → Classement mondial
```

### Routing

```typescript
// Navigation programmatique
import { router } from 'expo-router';

router.push('/dictionary');           // Navigate
router.replace('/(tabs)');            // Replace stack
router.back();                        // Go back
```

---

## 🔄 FLUX DE DONNÉES

### Initialisation de l'app

```
1. RootLayout charge
2. UserProvider s'initialise
   - Écoute onAuthStateChanged()
   - Si user connecté :
     * Écoute le document Firestore users/{uid}
     * Charge le profil, jetons, vies, etc. en temps réel
   - Si pas de user : loading = true (affiche spinner)

3. AppNavigation vérifie loading
   - Si loading → Affiche ActivityIndicator
   - Si !loading → Rend la Stack

4. Stack décide :
   - Si isUserConnected → /(tabs)
   - Si !isUserConnected → /onboarding → /register
```

### Mise à jour d'état

```
UserContext → Firestore (bidirectionnel)

Exemple : L'utilisateur complète une leçon
1. Clique "Finir"
2. Code appelle completeLesson(lessonId)
3. État local : masteredWordIds.add(...), tokens += X
4. updateDoc(Firestore) synchronise
5. onSnapshot listener reçoit la mise à jour
6. État global se met à jour → Composants re-render

Temps de sync : <500ms (réseau permitting)
```

---

## 📥 DONNÉES MOCK vs FIRESTORE

### Mock (Local)

**Fichiers** :
- `src/mock/dictionary.ts` : 150+ mots
- `src/mock/lessons.ts` : 3+ leçons
- `src/mock/premium.ts` : 3 contes/recettes

**Utilisation** :
- Lors du premier lancement
- Fallback si Firestore indisponible
- Migration : Scripts de migration (à exécuter manuellement)

### Firestore (Cloud)

**Collections** :
- `dictionary`
- `lessons`
- `premium`
- `users` (profils utilisateurs)

**Sync** :
- Real-time listeners sur les collections
- Mise à jour locale déclenchée par Firestore
- Analytics loggés automatiquement

### Scripts de migration

**Localisation** : `scripts/`

```bash
# Migration du dictionnaire
npm run migrate-dictionary

# Migration des vidéos (futur)
npm run migrate-videos

# Reset du projet
npm run reset-project
```

---

## 🚀 DÉPLOIEMENT & BUILD

### Configuration

**Fichier** : `app.json`

```json
{
  "expo": {
    "name": "ParlonsLocal",
    "slug": "ParlonsLocal",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/images/logo-p1.jpeg",
    "ios": {
      "bundleIdentifier": "com.parlonslocal.app",
      "supportsTablet": true
    },
    "android": {
      "package": "com.parlonslocal.app",
      "adaptiveIcon": { ... },
      "edgeToEdgeEnabled": true
    },
    "web": {
      "output": "static",
      "favicon": "./assets/images/favicon.png"
    },
    "plugins": [
      "expo-router",
      ["expo-splash-screen", { ... }],
      "expo-font",
      "expo-notifications"
    ]
  }
}
```

### Scripts

```bash
npm start              # Démarrer en dev (Expo)
npm run android        # Lancer sur émulateur Android
npm run ios            # Lancer sur simulateur iOS
npm run web            # Lancer sur web
npm run lint           # Vérifier le code
npm run reset-project  # Réinitialiser le projet
```

### EAS Build (pour deployment)

**Fichier** : `eas.json`

- Configure les builds iOS/Android
- Signings et provisioning
- À configurer selon vos besoins

### Firebase Credentials

**Fichier** : `src/services/firebase.ts`

```typescript
const firebaseConfig = {
  apiKey: "AIzaSyCcP84K3cR9W_VUIyNxk_NAmTtGhzsvgyg",
  authDomain: "parlonslocal-4f808.firebaseapp.com",
  projectId: "parlonslocal-4f808",
  storageBucket: "parlonslocal-4f808.firebasestorage.app",
  messagingSenderId: "475568935726",
  appId: "1:475568935726:web:1e8e925afb77c845da60bf"
};
```

**⚠️ SÉCURITÉ** : Ces credentials sont publiques (OK pour développement). Pour la production, utiliser des variables d'environnement.

---

## 🐛 GESTION D'ERREURS

### Écrans d'erreur

1. **Leçon introuvable**
   - Message : "Leçon introuvable"
   - Bouton : "Retour"

2. **Vies épuisées**
   - Message : "Plus de vies ! 💔"
   - Options : Recharger (50 🪙) ou "Plus tard"

3. **Erreur réseau**
   - Fallback sur mock data
   - Notification utilisateur

### Console Logs

- Mode debug activé partout
- Logs des événements Firebase
- Erreurs capturées et affichées

---

## 🎯 PROCHAINES ÉTAPES / TODO

1. **Leaderboard complet**
   - Afficher les top 100 apprenants
   - Filtre par pays/région

2. **Système de partage vidéo**
   - Upload depuis galerie
   - Modération communautaire
   - Récompenses pour vidéos populaires

3. **Notifications personnalisées**
   - Rappel pour maintenir le streak
   - Félicitations pour les jalons
   - Invitations d'amis

4. **Mode hors ligne**
   - Téléchargement de leçons
   - Sync automatique quand connecté

5. **Intégration sociale**
   - Ajouter des amis
   - Duels de quiz
   - Partage d'achievements

6. **Contenu générateur IA**
   - Génération d'exercices personnalisés
   - Feedback adaptatif

7. **Connexion Google/Apple**
   - Simplifie l'authentication

8. **Abonnement Premium**
   - Contenu illimité
   - Pas de pub
   - Récompenses doublées

---

## 📝 RÉSUMÉ TECHNIQUE

| Aspect | Détail |
|--------|--------|
| **Framework** | React Native + Expo |
| **Langage** | TypeScript |
| **Backend** | Firebase (Auth, Firestore, Storage, Analytics) |
| **Navigation** | Expo Router (file-based) |
| **État Global** | React Context API (UserContext) |
| **UI** | React Native built-in + Expo Icons |
| **Audio** | expo-speech |
| **Notifications** | expo-notifications |
| **Animation** | React Native Reanimated |
| **Persistance** | AsyncStorage + Firestore |
| **Versioning** | 1.0.0 |
| **Cible** | iOS (13+), Android (5+), Web |
| **Créateur** | J-Crafters Studio — 2026 |

---

## 🎓 POUR COMPRENDRE L'APP

### Flux utilisateur typique

```
1. L'utilisateur lance l'app
2. Voit le splash avec animation (logo + barre de progression)
3. Redirigé vers Onboarding (3 slides sur l'apprentissage)
4. Clique "Commencer" → Register
5. Remplit : pseudo, email, password, avatar
6. Firebase Auth crée le compte
7. Firestore enregistre le profil
8. Redirection vers Home (tabs)
9. Voit : Mot du jour, modules, proverbe
10. Clique "Dictionnaire" → Explore 150+ mots avec recherche
11. Clique "Leçons" → Voit les leçons progressives
12. Lance une leçon → Éducatif : concept + vocab + quiz
13. Si ≥50% réussite : Gagne jetons, marque comme complétée
14. Clique "Jeux" → Quiz, Memory, Puzzle
15. Joue et gagne/perd des jetons et vies
16. Accède au profil → Voit stats, badges, niveau
17. Clique "Se déconnecter"
```

### Points clés à retenir

1. **Gamification** : Jetons, vies, streak, badges
2. **Progression** : Leçons déverrouillables, niveaux
3. **Contenu culturel** : Contes, recettes, vidéos
4. **Personnalisation** : Avatar, pseudo, préférences
5. **Community** : Leaderboard, partage vidéo (futur)
6. **Real-time** : Sync Firestore bidirectionnelle
7. **Offline-first** : Mock data comme fallback
8. **Accessible** : Text-to-speech, UI claire, design inclusif

---

## 🌍 VALEURS DE L'APP

- **Éducation** : Enseigner le Dioula authentiquement
- **Culture** : Célébrer les traditions malinké
- **Communauté** : Créer des liens entre apprenants
- **Accessibilité** : Pour tous les niveaux et appareils
- **Durabilité** : Engagement long-terme via gamification

---

**Fin de la documentation.**

Cette application est une plateforme complète, gamifiée et culturellement riche pour l'apprentissage du Dioula. Elle combine éducation, divertissement et création de communauté dans une expérience mobile moderne et engageante.

