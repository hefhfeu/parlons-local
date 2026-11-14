# 🏗️ ARCHITECTURE DÉTAILLÉE & NOTES TECHNIQUES

## 1️⃣ ARCHITECTURE GÉNÉRALE

### Diagramme de flux de données

```
┌─────────────────────────────────────────────────────────────┐
│                    UTILISATEUR                              │
│         (Mobile / Web / Tablet)                            │
└──────────────────────────┬──────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                  EXPO RUNTIME                               │
│  (iOS/Android/Web - React Native entrypoint)               │
└──────────────────────────┬──────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                  REACT APP                                  │
│  ┌─────────────────────────────────────────────────────────┐
│  │ RootLayout (_layout.tsx)                                │
│  │ └─> UserProvider                                        │
│  │     └─> Stack Navigation (Expo Router)                  │
│  │         ├─> Splash                                      │
│  │         ├─> Onboarding                                  │
│  │         ├─> Auth (Register/Login)                       │
│  │         ├─> (tabs) [Bottom Navigation]                  │
│  │         │   ├─> Home                                    │
│  │         │   ├─> Dictionary                              │
│  │         │   ├─> Lessons                                 │
│  │         │   ├─> Games                                   │
│  │         │   └─> Profile                                 │
│  │         ├─> Lesson (Modal)                              │
│  │         ├─> Premium-Content                             │
│  │         ├─> Videos                                      │
│  │         ├─> Settings                                    │
│  │         └─> Leaderboard                                 │
│  │                                                          │
│  └─ UserContext (Global State)                             │
│     ├─ profile, tokens, hearts, streak, ...               │
│     ├─ Actions: addTokens(), completeLesson(), ...        │
│     └─ Effects: Firebase listeners, auth checks           │
│                                                             │
│  └─ Components                                             │
│     ├─ Games (Memory, Puzzle, Quiz)                       │
│     ├─ UI (Themed components, Cards, ...)                 │
│     └─ Utilities (Audio, Notifications, ...)              │
└──────────────────────────┬──────────────────────────────────┘
                          │
        ┌─────────────────┼─────────────────┐
        │                 │                 │
        ▼                 ▼                 ▼
    ┌────────────┐  ┌──────────────┐  ┌─────────────┐
    │ Firebase   │  │ AsyncStorage │  │ Expo APIs   │
    │ Backend    │  │ (Local Cache)│  │ (Audio,     │
    │            │  │              │  │  Notif, ... │
    │ Auth       │  │ User Tokens  │  │              │
    │ Firestore  │  │ Preferences  │  │ expo-speech │
    │ Storage    │  │              │  │ expo-notif  │
    │ Analytics  │  │              │  │ expo-router │
    └────────────┘  └──────────────┘  └─────────────┘
         │
    ┌────┴─────────────────────┐
    │  Firestore Collections   │
    ├────────────────────────────
    │ - users/{uid}
    │ - dictionary
    │ - lessons
    │ - premium
    │ - analytics (implicit)
    └────────────────────────────
```

---

## 2️⃣ FLUX D'AUTHENTIFICATION

### Sequential Diagram

```
Utilisateur          RegisterScreen         Firebase Auth       Firestore
    │                     │                       │                 │
    │─ Email + Pass ─────>│                       │                 │
    │                     │─ createUserWith... ──>│                 │
    │                     │                       │─ Créer user ──> │
    │                     │<─ userCredential ─────│                 │
    │                     │─ setDoc(users/{uid}) ─────────────────> │
    │                     │<─ Success ────────────────────────────── │
    │                     │─ updateProfile(...) ─│ (Context sync)   │
    │<─ Navigate to Tabs ─│                       │                 │
    │                     │                       │                 │

Login Flow (similaire, mais avec signInWithEmailAndPassword)

Init Check
Splash          RootLayout            Firebase Auth      UserContext
    │                │                       │                │
    │─ App starts ──>│                       │                │
    │                │─ onAuthStateChanged ─>│                │
    │                │<─ currentUser ────────│                │
    │                │────── Fetch Firestore doc ──────────────│
    │                │<───── User data ─────────────────────────│
    │                │─ loading = false ─────│                │
    │<─ Render Tabs ─│                       │                │
    │                │                       │                │
```

---

## 3️⃣ STATE MANAGEMENT (UserContext)

### Structure détaillée

```typescript
// Initialisation
const UserContext = createContext<UserContextType | null>(null);

// Dans UserProvider
const [currentUser, setCurrentUser] = useState<User | null>(null);
const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
const [tokens, setTokens] = useState(0);
const [hearts, setHearts] = useState(5);
const [streak, setStreak] = useState(0);
const [masteredWordIds, setMasteredWordIds] = useState<Set<string>>(new Set());
// ... autres états

// Effects
useEffect(() => {
  // 1. Auth listener
  const unsub = onAuthStateChanged(auth, (user) => {
    setCurrentUser(user);
  });
  return unsub;
}, []);

useEffect(() => {
  // 2. Firestore listener (temps réel)
  if (!currentUser) return;
  const docRef = doc(db, 'users', currentUser.uid);
  const unsub = onSnapshot(docRef, (docSnap) => {
    if (docSnap.exists()) {
      const data = docSnap.data();
      setProfile(data.profile);
      setTokens(data.tokens);
      // ... sync tout
    }
  });
  return unsub;
}, [currentUser]);

// Actions (mémoisées)
const addTokens = useCallback((amount: number) => {
  setTokens(prev => prev + amount);
  // Sync Firestore en background
  updateDoc(doc(db, 'users', currentUser!.uid), {
    tokens: FieldValue.increment(amount)
  });
}, [currentUser]);

const value = useMemo(() => ({
  // States
  loading, currentUser, profile, tokens, hearts, ...
  // Actions
  addTokens, completeLesson, markWordMastered, ...
}), [loading, tokens, hearts, ...]);

return (
  <UserContext.Provider value={value}>
    {children}
  </UserContext.Provider>
);
```

### Utilisation partout

```typescript
// Dans n'importe quel écran/composant
const { tokens, hearts, addTokens, completeLesson } = useUser();

// Le hook lance une erreur claire si utilisé en dehors du Provider
if (!ctx) throw new Error('useUser() must be inside <UserProvider>');
```

---

## 4️⃣ FLUX DE NAVIGATION (Expo Router)

### File-based routing

```
app/                      → Route / (racine)
├── _layout.tsx           → RootLayout (Provider wrap)
├── splash.tsx            → Route /splash
├── onboarding.tsx        → Route /onboarding
├── login.tsx             → Route /login
├── register.tsx          → Route /register
├── lesson.tsx            → Route /lesson?id=...
├── premium-content.tsx   → Route /premium-content?id=...
├── videos.tsx            → Route /videos
├── settings.tsx          → Route /settings
│
├── (tabs)/               → Route group, NOT in URL
│   ├── _layout.tsx       → BottomTabNavigator
│   ├── index.tsx         → Route /(tabs) ou /(tabs)/home
│   ├── dictionary.tsx    → Route /(tabs)/dictionary
│   ├── lessons.tsx       → Route /(tabs)/lessons
│   ├── games.tsx         → Route /(tabs)/games
│   └── profile.tsx       → Route /(tabs)/profile
└── leaderboard.tsx       → Route /leaderboard
```

### Navigation Code

```typescript
import { router } from 'expo-router';

// Naviguer vers un écran
router.push('/dictionary');
router.push('/lesson?id=l1');
router.push('/(tabs)/games');

// Remplacer l'écran courant (détruit l'historique)
router.replace('/(tabs)');
router.replace('/login');

// Retour
router.back();

// Linking
<Link href="/dictionary">
  <Text>Aller au dictionnaire</Text>
</Link>
```

### Stack Configuration (_layout.tsx)

```typescript
<Stack screenOptions={{ headerShown: false }}>
  <Stack.Screen name="splash" />
  <Stack.Screen name="onboarding" />
  <Stack.Screen name="(tabs)" />
  <Stack.Screen 
    name="lesson" 
    options={{ 
      presentation: 'modal',  // Leçon en modal
      animationEnabled: true 
    }} 
  />
</Stack>
```

---

## 5️⃣ FIRESTORE OPERATIONS

### Patterns courants

#### Lecture unique (snapshot)

```typescript
import { doc, getDoc } from 'firebase/firestore';

const docRef = doc(db, 'lessons', 'l1');
const docSnap = await getDoc(docRef);

if (docSnap.exists()) {
  console.log('Data:', docSnap.data());
}
```

#### Lecture temps réel (listener)

```typescript
import { doc, onSnapshot } from 'firebase/firestore';

const unsubscribe = onSnapshot(
  doc(db, 'users', currentUser.uid),
  (docSnap) => {
    if (docSnap.exists()) {
      setUserData(docSnap.data());  // Re-render à chaque changement
    }
  },
  (error) => console.error(error)
);

// Cleanup dans useEffect
return () => unsubscribe();
```

#### Query

```typescript
import { collection, query, where, getDocs } from 'firebase/firestore';

const q = query(
  collection(db, 'dictionary'),
  where('category', '==', 'salutations')
);

const snapshot = await getDocs(q);
const words = snapshot.docs.map(doc => ({
  id: doc.id,
  ...doc.data()
}));
```

#### Mise à jour

```typescript
import { doc, updateDoc, FieldValue } from 'firebase/firestore';

// Mise à jour partielle
await updateDoc(doc(db, 'users', uid), {
  tokens: newTokenCount,
  lastUpdated: new Date(),
});

// Incrémenter un nombre
import { increment } from 'firebase/firestore';
await updateDoc(doc(db, 'users', uid), {
  tokens: increment(10),  // +10
});
```

#### Écriture atomique (transaction)

```typescript
import { runTransaction } from 'firebase/firestore';

await runTransaction(db, async (transaction) => {
  const userRef = doc(db, 'users', uid);
  const userSnap = await transaction.get(userRef);
  
  if (!userSnap.exists()) throw new Error('User not found');
  
  const newTokens = userSnap.data().tokens - 50;
  transaction.update(userRef, { tokens: newTokens });
});
```

### Règles Firestore (firestore.rules)

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Utilisateur ne peut lire que son profil
    match /users/{uid} {
      allow read, write: if request.auth.uid == uid;
    }
    
    // Collections publiques (lecture seule)
    match /dictionary/{doc=**} {
      allow read: if true;
      allow write: if false;  // Admin seulement (via API)
    }
    
    match /lessons/{doc=**} {
      allow read: if true;
      allow write: if false;
    }
    
    match /premium/{doc=**} {
      allow read: if true;
      allow write: if false;
    }
  }
}
```

---

## 6️⃣ COMPOSANTS PRINCIPAUX

### Structure générale d'un écran

```typescript
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useUser } from '../contexts/UserContext';
import { COLORS, FONTS, SPACING } from '../constants/theme';

export default function MyScreen() {
  // 1. Hooks
  const { profile, tokens } = useUser();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  // 2. Effects
  useEffect(() => {
    const fetchData = async () => {
      try {
        // API call ou Firestore
        const result = await someAsyncFunction();
        setData(result);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []); // Dependencies

  // 3. Handlers
  const handlePress = () => {
    // Action
  };

  // 4. Conditional rendering
  if (loading) {
    return <ActivityIndicator size="large" color={COLORS.primary} />;
  }

  // 5. JSX
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{profile.pseudo}</Text>
        <Text style={styles.subtitle}>Jetons: {tokens}</Text>
      </View>

      <View style={styles.content}>
        {/* Contenu */}
      </View>

      <Pressable style={styles.button} onPress={handlePress}>
        <Text style={styles.buttonText}>Action</Text>
      </Pressable>
    </ScrollView>
  );
}

// 6. Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.lg,
  },
  title: {
    ...FONTS.screenTitle,
    color: COLORS.text,
  },
  // ...
});
```

### Composant réutilisable

```typescript
interface MyComponentProps {
  title: string;
  onPress?: () => void;
  disabled?: boolean;
}

export const MyComponent: React.FC<MyComponentProps> = ({
  title,
  onPress,
  disabled = false,
}) => {
  return (
    <Pressable
      style={[styles.container, disabled && styles.disabled]}
      onPress={onPress}
      disabled={disabled}
    >
      <Text style={styles.text}>{title}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: { /* ... */ },
  disabled: { opacity: 0.5 },
  text: { /* ... */ },
});
```

---

## 7️⃣ GESTION D'ERREURS

### Try-catch pattern

```typescript
try {
  // Operation
  const result = await asyncOp();
} catch (error: any) {
  // Specific handling
  if (error.code === 'auth/user-not-found') {
    setErrorMsg('Utilisateur non trouvé');
  } else if (error.code === 'permission-denied') {
    setErrorMsg('Accès refusé');
  } else {
    setErrorMsg('Erreur inconnue');
  }
  console.error('Full error:', error);
} finally {
  setLoading(false);
}
```

### Validation d'entrée

```typescript
const isFormValid = () => {
  if (!email.includes('@')) {
    Alert.alert('Erreur', 'Email invalide');
    return false;
  }
  if (password.length < 6) {
    Alert.alert('Erreur', 'Mot de passe trop court (min 6)');
    return false;
  }
  return true;
};
```

### Fallback data

```typescript
const fetchData = async () => {
  try {
    const data = await getFromFirestore();
    return data;
  } catch (e) {
    console.warn('Firestore unavailable, using mock:', e);
    return MOCK_DATA;  // Fallback
  }
};
```

---

## 8️⃣ PERFORMANCE OPTIMISATIONS

### Memoization

```typescript
// Éviter re-render inutiles
const memoizedValue = useMemo(() => {
  return expensiveCalculation(tokens, hearts);
}, [tokens, hearts]);

// Memoized callback
const handlePress = useCallback(() => {
  completeLesson(lessonId);
}, [lessonId, completeLesson]);

// Memoized component
const MyCard = React.memo(({ title, onPress }) => (
  <Pressable onPress={onPress}>
    <Text>{title}</Text>
  </Pressable>
));
```

### FlatList optimization

```typescript
<FlatList
  data={items}
  renderItem={renderItem}
  keyExtractor={(item) => item.id}
  removeClippedSubviews={true}  // Virtualization
  maxToRenderPerBatch={10}      // Batch rendering
  updateCellsBatchingPeriod={50}
  getItemLayout={(data, index) => ({
    length: ITEM_HEIGHT,
    offset: ITEM_HEIGHT * index,
    index,
  })}
/>
```

### Image optimization

```typescript
import { Image } from 'expo-image';

// Lazy load
<Image
  source={{ uri: 'https://...' }}
  placeholder={PLACEHOLDER_BLURHASH}
  contentFit="cover"
  transition={200}
/>
```

---

## 9️⃣ TESTING

### Unit test (Jest)

```typescript
// __tests__/UserContext.test.ts
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import UserProvider, { useUser } from '../contexts/UserContext';

describe('UserContext', () => {
  it('should add tokens', async () => {
    const TestComponent = () => {
      const { tokens, addTokens } = useUser();
      return (
        <View>
          <Text>{tokens}</Text>
          <Pressable onPress={() => addTokens(10)}>
            <Text>Add</Text>
          </Pressable>
        </View>
      );
    };

    const { getByText } = render(
      <UserProvider>
        <TestComponent />
      </UserProvider>
    );

    expect(getByText('100')).toBeTruthy();  // Initial
    fireEvent.press(getByText('Add'));
    await waitFor(() => {
      expect(getByText('110')).toBeTruthy();  // After add
    });
  });
});
```

### Integration test

```typescript
// e2e/quiz.e2e.ts
describe('Quiz Flow', () => {
  beforeAll(async () => {
    await device.launchApp();
  });

  it('should complete a quiz', async () => {
    await element(by.text('Games')).tap();
    await element(by.text('Quiz')).tap();
    
    // Answer questions
    await element(by.text('Option A')).tap();
    await element(by.text('Next')).tap();
    
    // Verify reward
    await expect(element(by.text('+10 🪙'))).toBeVisible();
  });
});
```

---

## 🔟 DEBUGGING TIPS

### React DevTools

```bash
npm start
# Press 'j' pour ouvrir React DevTools (web)
```

### Redux DevTools (si Redux était utilisé)

```typescript
// On utilise Context, pas Redux, mais similaire:
// UserContext Provider === Store central
// useUser hook === useSelector
```

### Console logs stratégiques

```typescript
// Auth debugging
console.log(`[Auth] User: ${currentUser?.uid}`);

// Firestore operations
console.log(`[Firestore] Fetching from: users/${uid}`);

// State changes
console.log(`[State] Tokens: ${tokens}`);

// Performance
console.time('fetchLesson');
// ... operation
console.timeEnd('fetchLesson');
```

### Network debugging

```typescript
// Vérifier requêtes Firestore
firebase.firestore().enableNetworkLogging(true);  // Dev only
```

### Erreurs courantes

```
❌ "useUser() must be inside <UserProvider>"
✓ Checker que l'écran est wrappé par UserProvider dans la navigation

❌ "Cannot read property 'uid' of null"
✓ currentUser peut être null pendant le chargement

❌ "Attempted to navigate before mounting the navigator"
✓ Ne pas appeler router.push() pendant le render; utiliser useEffect

❌ "Firestore: Missing or insufficient permissions"
✓ Checker firestore.rules et les règles de sécurité

❌ "QuotaExceeded"
✓ Limiter les listeners Firestore, utiliser une seule instance
```

---

## 1️⃣1️⃣ DÉPLOIEMENT

### Préparation

```bash
# 1. Vérifier la version
cat app.json | grep '"version"'

# 2. Vérifier les erreurs
npm run lint

# 3. Tester sur device
npm start

# 4. Build
eas build --platform ios
eas build --platform android
```

### EAS Submit (pour App Store / Play Store)

```bash
# Après build
eas submit --platform ios
eas submit --platform android

# Ou directement
eas build --platform ios --auto-submit
```

### Considérations de sécurité

1. **Firebase credentials** : Ajouter à `.env` (pas en dur)
2. **API keys** : Utiliser variable d'environnement
3. **Firestore rules** : Vérifier avant déployer
4. **User data** : GDPR/Privacy compliant
5. **Analytics** : Configurer consentement

---

## 1️⃣2️⃣ RESSOURCES FIREBASE

### Collections & Documents

| Collection | Purpose | Example Doc |
|------------|---------|-------------|
| `users` | Profils utilisateurs | `{uid: {pseudo, tokens, ...}}` |
| `dictionary` | Vocabulaire Dioula | `{id: {french, dioula, ...}}` |
| `lessons` | Leçons interactives | `{id: {title, contents[], ...}}` |
| `premium` | Contes/recettes | `{id: {title, body, cost, ...}}` |

### Indexes recommandés

```
users: Triés par tokens DESC (leaderboard)
dictionary: Filtré par category
lessons: Aucun (accès par ID)
premium: Aucun (accès par ID)
```

### Monitoring

- **Firebase Console** : firebaseapps.com
- **Metrics** : Lecture/Écriture, Storage, etc.
- **Alerts** : Configurer alertes quota

---

## 1️⃣3️⃣ PATTERNS AVANCÉS

### Custom Hook Pattern

```typescript
export function useLesson(lessonId: string) {
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const docRef = doc(db, 'lessons', lessonId);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        setLesson({ id: docSnap.id, ...docSnap.data() } as Lesson);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, [lessonId]);

  return { lesson, loading };
}

// Utilisation
const { lesson, loading } = useLesson('l1');
```

### HOC Pattern (Higher-Order Component)

```typescript
function withUser<P extends object>(
  Component: React.ComponentType<P & { tokens: number }>
) {
  return (props: P) => {
    const { tokens } = useUser();
    return <Component {...props} tokens={tokens} />;
  };
}

export default withUser(MyComponent);
```

### Render Props

```typescript
interface RenderPropsProps {
  render: (tokens: number) => React.ReactNode;
}

function UserTokens({ render }: RenderPropsProps) {
  const { tokens } = useUser();
  return <>{render(tokens)}</>;
}

// Usage
<UserTokens render={(tokens) => <Text>{tokens} 🪙</Text>} />
```

---

## 1️⃣4️⃣ MONITORING & ANALYTICS

### Événements Firebase trackés

```typescript
import { trackEvent } from '../src/services/firebase';

// Après navigation
trackEvent('screen_view', {
  screen_name: 'dictionary',
  timestamp: new Date().toISOString(),
});

// Après quiz
trackEvent('quiz_completed', {
  lesson_id: 'l1',
  score: 4,
  total: 5,
  duration_seconds: 45,
});

// Après achat
trackEvent('purchase', {
  item_id: 'p1',
  cost: 100,
  currency: 'TOKENS',
});
```

### Dashboard Firebase

- Événements en temps réel
- Utilisateurs actifs
- Crashes et erreurs
- Performance metrics

---

**Document rédigé par J-Crafters Studio - Avril 2026**

Cette documentation technique couvre tout ce qu'un développeur doit savoir pour contribuer ou déployer ParlonsLocal.

