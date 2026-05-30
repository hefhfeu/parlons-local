// src/services/firebase.ts
// Configuration centrale de Firebase pour ParlonsLocal
// J-Crafters Studio — 2026

import { initializeApp } from 'firebase/app';
// @ts-ignore
import { getAuth, initializeAuth } from 'firebase/auth';
// @ts-ignore
import { getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getAnalytics, logEvent, isSupported } from 'firebase/analytics';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Remplacer par vos identifiants Firebase Console
const firebaseConfig = {
  apiKey: "AIzaSyCcP84K3cR9W_VUIyNxk_NAmTtGhzsvgyg",
  authDomain: "parlonslocal-4f808.firebaseapp.com",
  projectId: "parlonslocal-4f808",
  storageBucket: "parlonslocal-4f808.firebasestorage.app",
  messagingSenderId: "475568935726",
  appId: "1:475568935726:web:1e8e925afb77c845da60bf"
};

// Initialisation de l'App
const app = initializeApp(firebaseConfig);

// Initialisation de Auth avec persistance locale (pour rester connecté)
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});

// Initialisation des autres services
const db = getFirestore(app);
const storage = getStorage(app);

// Initialisation asynchrone de l'analytics (nécessaire pour la compatibilité mobile)
let analytics: any;
isSupported().then(supported => {
  if (supported) {
    analytics = getAnalytics(app);
  }
});

export const trackEvent = (eventName: string, params?: object) => {
  if (analytics) {
    logEvent(analytics, eventName, params);
  }
};

export { app, auth, db, storage, analytics };
