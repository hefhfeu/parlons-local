# 📚 PLAN D'APPRENTISSAGE MODULAIRE

Ce guide structuré vous permettra de maîtriser ParlonsLocal de manière progressive, du concept au code.

---

## 🎯 NIVEAUX DE COMPÉTENCE

### Niveau 1️⃣ : UTILISATEUR FINAL (1-2 heures)

**Objectif** : Comprendre comment utiliser l'app comme utilisateur normal.

#### Étapes

1. **Lancer l'app**
   - Voir le splash screen avec animation
   - Passer l'onboarding (3 slides)
   - Créer un compte (pseudo, email, password, avatar)
   - Accéder à l'accueil

2. **Explorer le dictionnaire**
   - Lister tous les mots
   - Filtrer par catégorie
   - Rechercher (français/dioula)
   - Écouter la prononciation (🔊)
   - Marquer un mot comme maîtrisé (❤️)

3. **Faire une leçon**
   - Sélectionner une leçon
   - Suivre les étapes (concept → vocab → quiz)
   - Répondre aux quiz
   - Voir la récompense à la fin

4. **Jouer aux jeux**
   - Jouer au Quiz (5 questions, temps limité)
   - Jouer au Memory (6 paires)
   - Jouer au Puzzle (5 mots)
   - Gagner des jetons et des badges

5. **Vérifier le profil**
   - Voir les stats (mots appris, streak, quiz)
   - Voir les badges débloqués
   - Vérifier la progression vers le prochain niveau

#### Documents à lire
- README.md (vue d'ensemble)
- QUICK_REFERENCE.md (sections : "TL;DR", "Économie du jeu", "Écrans principaux")

---

### Niveau 2️⃣ : POWER USER (2-4 heures)

**Objectif** : Comprendre la gamification et la stratégie de progression.

#### Étapes

1. **Maîtriser le système de jetons**
   - Regarder les récompenses pour chaque activité
   - Calculer la rentabilité des dépenses (déblocage, premium)
   - Optimiser la progression

2. **Gérer les ressources**
   - Comprendre le cooldown des vies (5 max, −1 par erreur)
   - Savoir quand acheter des vies (50 jetons = 5 vies)
   - Maintenir un streak quotidien

3. **Débloquer le contenu premium**
   - Lire les contes (L'Araignée et l'Hyène, etc.)
   - Apprendre une recette (Riz Gras)
   - Voir le contenu verrouillé et sa valeur

4. **Atteindre les niveaux**
   - Tracer la progression (Débutant → Intermédiaire)
   - Comprendre les seuils (100 mots = prochain niveau)
   - Débloquer les badges progressivement

#### Documents à lire
- QUICK_REFERENCE.md (sections : "Économie du jeu", "Badges", "Leçons")
- DOCUMENTATION_COMPLETE.md (sections : "Système d'économie", "Contenus premium")

---

### Niveau 3️⃣ : DÉVELOPPEUR FRONTEND (4-8 heures)

**Objectif** : Comprendre comment les écrans et composants fonctionnent.

#### Étapes

1. **Setuper l'environnement dev**
   ```bash
   cd ParlonsLocal
   npm install
   npm start
   # Choisir iOS/Android/Web
   ```

2. **Explorer la structure du code**
   - Lire `app/_layout.tsx` (navigation racine)
   - Lire `app/(tabs)/index.tsx` (écran home)
   - Lire `contexts/UserContext.tsx` (état global)

3. **Comprendre un écran complet**
   - Ouvrir `app/(tabs)/dictionary.tsx`
   - Tracer les imports
   - Identifier les états (useState)
   - Identifier les effets (useEffect)
   - Voir comment les styles sont appliqués

4. **Modifier un écran simple**
   - Changer un titre
   - Ajouter une nouvelle catégorie de couleurs
   - Ajouter un bouton qui affiche une alerte
   - Commit et voir le hot reload

5. **Ajouter une nouvelle fonctionnalité UI**
   - Créer un nouveau composant `MyNewCard.tsx`
   - L'intégrer dans Home
   - Tester sur device

#### Documents à lire
- ARCHITECTURE_TECHNIQUE.md (section : "Composants principaux")
- `constants/theme.ts` (étudier le design system)
- `app/(tabs)/index.tsx`, `app/(tabs)/dictionary.tsx` (parcourir le code)

#### Code Samples

**Lire un écran simple** :
```
- Ouvrir app/(tabs)/dictionary.tsx
- Trouver : import, types, useState, useEffect, return JSX, styles
- Noter : useUser() hook, Firestore queries, ScrollView, FlatList
```

**Modifier un style** :
```typescript
// Avant
const styles = StyleSheet.create({
  title: { ...FONTS.screenTitle, color: COLORS.text },
});

// Après
const styles = StyleSheet.create({
  title: { 
    ...FONTS.screenTitle, 
    color: COLORS.primary,  // Changer couleur
    fontSize: 28,           // Augmenter taille
  },
});
```

---

### Niveau 4️⃣ : DÉVELOPPEUR BACKEND/FIREBASE (8-16 heures)

**Objectif** : Maîtriser l'intégration Firebase et les opérations Firestore.

#### Étapes

1. **Configurer Firebase localement**
   - Créer un projet Firebase Console
   - Copier les credentials dans `src/services/firebase.ts`
   - Activer Authentication (Email/Password)
   - Créer les collections Firestore

2. **Créer les collections Firestore**
   ```javascript
   // Console Firebase → Firestore Database

   // 1. Collection: users
   db.collection('users').doc(uid).set({
     pseudo: 'Kofi',
     email: 'kofi@ex.com',
     tokens: 100,
     hearts: 5,
     ...
   });

   // 2. Collection: dictionary (150+ docs)
   // Importer depuis mock/dictionary.ts

   // 3. Collection: lessons (3+ docs)
   // Importer depuis mock/lessons.ts

   // 4. Collection: premium (3 docs)
   // Importer depuis mock/premium.ts
   ```

3. **Tester l'authentification**
   - Signup manuel via app
   - Vérifier que l'utilisateur apparaît dans Firebase Console
   - Tester login/logout
   - Vérifier persistence (token dans AsyncStorage)

4. **Tester les listeners Firestore**
   - Ouvrir `contexts/UserContext.tsx`
   - Voir les `onSnapshot` listeners
   - Modifier un doc dans Firebase Console
   - Observer le re-render automatique dans l'app

5. **Implémenter une nouvelle requête**
   - Créer une fonction pour récupérer les utilisateurs avec streak > 5
   - L'utiliser dans Leaderboard
   - Optimiser avec indexes si nécessaire

#### Documents à lire
- ARCHITECTURE_TECHNIQUE.md (section : "Firestore Operations")
- `src/services/firebase.ts` (initialisation)
- `contexts/UserContext.tsx` (listeners)
- `firestore.rules` (sécurité)

#### Code Samples

**Ajouter une collection** :
```typescript
// Dans UserContext.tsx ou un custom hook

import { collection, onSnapshot, query, where } from 'firebase/firestore';

useEffect(() => {
  const q = query(
    collection(db, 'lessons'),
    where('category', '==', 'Bases')
  );
  
  const unsubscribe = onSnapshot(q, (snapshot) => {
    const lessons = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    setLessons(lessons);
  });

  return unsubscribe;  // Cleanup
}, []);
```

**Updater un document** :
```typescript
import { doc, updateDoc, increment } from 'firebase/firestore';

const addTokens = async (amount: number) => {
  const userRef = doc(db, 'users', currentUser.uid);
  await updateDoc(userRef, {
    tokens: increment(amount),  // +amount
  });
};
```

---

### Niveau 5️⃣ : ARCHITECTE FULLSTACK (16-32 heures)

**Objectif** : Maîtriser l'architecture complète et pouvoir déployer en production.

#### Étapes

1. **Étudier l'architecture globale**
   - Lire ARCHITECTURE_TECHNIQUE.md complètement
   - Créer des diagrammes (UML, sequence, data flow)
   - Identifier les dépendances

2. **Optimiser la performance**
   - Profilage : React DevTools, Flipper
   - Identifier les re-renders inutiles
   - Ajouter memoization (useMemo, useCallback, React.memo)
   - Optimiser les images et assets

3. **Sécurité & Compliance**
   - Vérifier `firestore.rules`
   - Implémenter GDPR (export/suppression de données)
   - Chiffrer données sensibles si nécessaire
   - Tester injection SQL / XSS

4. **Déploiement**
   - Setup EAS (Expo Application Services)
   - Configuration CI/CD
   - Build iOS et Android
   - Submit à App Store et Play Store

5. **Monitoring & Analytics**
   - Setup Firebase Analytics
   - Configurer crashlytics
   - Créer dashboards
   - Mettre en place alertes

6. **Évolutivité**
   - Planifier pour 100k utilisateurs
   - Optimiser Firestore (indexes, queries)
   - Mettre en cache (local + CDN)
   - Load testing

#### Documents à lire
- ARCHITECTURE_TECHNIQUE.md (complet)
- DOCUMENTATION_COMPLETE.md (complet)
- Firebasphinx docs officielles
- Expo docs officielles

#### Code Samples

**Setup EAS** :
```bash
# 1. Installer CLI
npm install -g eas-cli

# 2. Login
eas login

# 3. Configurer
eas build:configure

# 4. Build
eas build --platform ios

# 5. Deploy
eas submit --platform ios
```

**Monitoring** :
```typescript
import { logEvent } from 'firebase/analytics';

// Tracer événement personnalisé
logEvent(analytics, 'user_level_up', {
  user_id: uid,
  new_level: 'Intermédiaire',
  words_count: 150,
  timestamp: new Date().toISOString(),
});
```

---

## 📖 LEARNING PATHS PAR RÔLE

### Pour un Designer
1. Étudier `constants/theme.ts` (design system)
2. Lire QUICK_REFERENCE.md (couleurs, typographie)
3. Explorer les écrans dans Figma/UI kit (si disponible)
4. Proposer des améliorations UI

### Pour un QA/Testeur
1. Niveau 1-2 : User flows complets
2. Tester tous les chemins : signup → leçon → quiz → profil
3. Documenter bugs dans un spreadsheet
4. Tester sur différents appareils (iOS 13+, Android 5+)

### Pour un DevOps
1. Niveau 4-5 : Firebase, EAS, CI/CD
2. Setup les variables d'environnement
3. Configurer les builds automatiques
4. Mettre en place monitoring

### Pour un ML Engineer
1. Niveau 5 : Comprendre données utilisateur
2. Analyser patterns d'apprentissage
3. Proposer recommandations personnalisées
4. Implémenter adaptive difficulty

---

## 🔧 CHECKLIST POUR CHAQUE NIVEAU

### Niveau 1️⃣ (Utilisateur) ✓
- [ ] J'ai lancé l'app et créé un compte
- [ ] J'ai exploré le dictionnaire (au moins 5 mots)
- [ ] J'ai complété une leçon entière
- [ ] J'ai joué à au moins 2 jeux
- [ ] J'ai gagné des jetons et des badges
- [ ] Je comprends le système d'économie (jetons, vies, streak)

### Niveau 2️⃣ (Power User) ✓
- [ ] Je connais tous les modes de jeu et leurs récompenses
- [ ] Je peux calculer le ROI d'une dépense de jetons
- [ ] J'ai déverrouillé au moins 1 contenu premium
- [ ] Je comprends comment les niveaux progressent
- [ ] J'ai un streak de 3+ jours
- [ ] Je connais les 12+ catégories du dictionnaire

### Niveau 3️⃣ (Dev Frontend) ✓
- [ ] J'ai setup l'env de dev et lancé l'app
- [ ] Je peux lire et comprendre `_layout.tsx`
- [ ] Je peux modifier un écran (texte, couleurs, layout)
- [ ] J'ai crée un nouveau composant simple
- [ ] Je comprends les props et les hooks (useState, useEffect, useUser)
- [ ] Je peux ajouter un bouton qui déclenche une action
- [ ] Je comprends le design system (COLORS, FONTS, SPACING)

### Niveau 4️⃣ (Dev Backend) ✓
- [ ] J'ai un projet Firebase fonctionnel
- [ ] Les 4 collections (users, dictionary, lessons, premium) sont créées et peuplées
- [ ] L'authentification fonctionne (signup/login)
- [ ] Les listeners Firestore synchronisent correctement
- [ ] Je peux créer une nouvelle requête Firestore
- [ ] Je comprends les règles de sécurité (firestore.rules)
- [ ] J'ai testé les transactions atomiques

### Niveau 5️⃣ (Fullstack) ✓
- [ ] J'ai lu et compris l'architecture complète
- [ ] J'ai créé des diagrammes d'architecture
- [ ] J'ai optimisé au moins une page pour la performance
- [ ] J'ai implémenté une fonctionnalité de bout en bout
- [ ] J'ai setup EAS et fait un build test
- [ ] J'ai configuré Firebase Analytics
- [ ] Je pourrais déployer en production
- [ ] Je pourrais former d'autres développeurs sur ce codebase

---

## 📚 RESSOURCES EXTERNES

### Documentation Officielle
- **Expo** : https://docs.expo.dev
- **React Native** : https://reactnative.dev
- **Firebase** : https://firebase.google.com/docs
- **TypeScript** : https://www.typescriptlang.org
- **React Router** : https://reactrouter.com

### Tutoriels (YouTube/Udemy)
- "React Native for Beginners" (Brice Ayres)
- "Firebase Masterclass" (Andrei Neagoie)
- "Expo Router Navigation" (Simon Grimm)

### Communautés
- Expo Discord : https://chat.expo.dev
- Firebase Community : https://firebase.google.com/community
- React Native Community : https://github.com/react-native-community

---

## 💡 CONSEILS PRATIQUES

### Bien lire le code
```
1. Lire les imports (voir les dépendances)
2. Comprendre les types (TypeScript interfaces)
3. Tracer les hooks utilisés (useState, useContext, etc.)
4. Suivre le flux du rendu (JSX)
5. Voir les styles appliqués
6. Ajouter des console.log pour débugger
```

### Bien modifier le code
```
1. Ne jamais modifier directement Firestore en production
2. Toujours tester en dev d'abord
3. Utiliser des branches git (git checkout -b feature/...)
4. Commiter régulièrement et clairement
5. Tester sur device réel (pas juste simulateur)
6. Documenter les changements majeurs
```

### Débugger efficacement
```
// Ajouter des logs stratégiques
console.log('[DEBUG] User loaded:', currentUser);
console.log('[DEBUG] Tokens before:', tokens);

// Utiliser breakpoints (React DevTools)
// Utiliser Flipper pour Flutter/React Native
// Vérifier Firebase Console pour les erreurs Firestore
```

---

## 🎓 PROJET FINAL PAR NIVEAU

### Niveau 3️⃣ : Ajouter une nouvelle page

**Tâche** : Créer une page "Statistiques" affichant les 5 meilleures catégories.

```typescript
// app/(tabs)/stats.tsx
import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useUser } from '../contexts/UserContext';
import { COLORS, FONTS, SPACING } from '../constants/theme';

export default function StatsScreen() {
  const { masteredWordIds } = useUser();

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Tes stats 📊</Text>
      {/* Afficher top 5 catégories */}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  title: { ...FONTS.screenTitle, color: COLORS.text, margin: SPACING.md },
});
```

### Niveau 4️⃣ : Ajouter une nouvelle collection

**Tâche** : Créer une collection "Achievements" avec 5 achievements personnalisés, et tracker quand l'utilisateur les gagne.

```typescript
// src/mock/achievements.ts
export const ACHIEVEMENTS = [
  { id: 'a1', title: 'Premier mot', condition: 'masteredWords >= 1' },
  // ...
];

// Puis : 
// 1. Créer collection Firestore
// 2. Ajouter tracker dans UserContext
// 3. Afficher sur profil
```

### Niveau 5️⃣ : Feature complète

**Tâche** : Implémenter un système de "Défis hebdomadaires" :
1. Collection Firestore : `weekly_challenges`
2. Écran : "Défis" affichant les challenges de la semaine
3. Tracker : Marquer comme complété
4. Récompense : Bonus jetons si 3+ complétés
5. Analytics : Tracker participation

---

## ✅ VALIDATION DE COMPÉTENCES

### Certificat Niveau 3️⃣ (Frontend)

**Critères** :
- [ ] Peut modifier n'importe quel écran existant
- [ ] Peut créer un nouveau composant réutilisable
- [ ] Comprend le design system
- [ ] Peut ajouter une nouvelle page à la navigation
- [ ] Connaît les patterns React (hooks, context)

**Test** : "Crée une page About avec les infos du projet"

### Certificat Niveau 4️⃣ (Backend)

**Critères** :
- [ ] Peut gérer Firebase Auth
- [ ] Comprend les listeners Firestore
- [ ] Peut écrire des queries complexes
- [ ] Connaît les règles de sécurité
- [ ] Peut migrer les données

**Test** : "Ajoute une collection 'feedback' et sync avec l'app"

### Certificat Niveau 5️⃣ (Fullstack)

**Critères** :
- [ ] Peut déployer en production
- [ ] Peut optimiser la performance
- [ ] Comprend la scalabilité
- [ ] Peut maintenir le système
- [ ] Peut former d'autres développeurs

**Test** : "Déploie l'app sur iOS et Android"

---

**Bonne chance dans votre apprentissage ! 🚀**

Pour des questions : Consultez la documentation complète ou explorez le code source.

