import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, setDoc } from 'firebase/firestore';
import { ALL_MOCK_DATA } from '../src/mock/dictionary';
import { MOCK_LESSONS } from '../src/mock/lessons';
import { MOCK_PREMIUM } from '../src/mock/premium';

const firebaseConfig = {
  apiKey: "AIzaSyCcP84K3cR9W_VUIyNxk_NAmTtGhzsvgyg",
  authDomain: "parlonslocal-4f808.firebaseapp.com",
  projectId: "parlonslocal-4f808",
  storageBucket: "parlonslocal-4f808.firebasestorage.app",
  messagingSenderId: "475568935726",
  appId: "1:475568935726:web:1e8e925afb77c845da60bf"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export const migrateData = async () => {
  console.log("Début de la migration...");

  try {
    // 1. Dictionnaire
    const dictRef = collection(db, 'dictionary');
    for (const word of ALL_MOCK_DATA) {
      await setDoc(doc(dictRef, word.id), word);
    }
    console.log("Dictionnaire migré !");

    // 2. Leçons
    const lessonsRef = collection(db, 'lessons');
    for (const lesson of MOCK_LESSONS) {
      await setDoc(doc(lessonsRef, lesson.id), lesson);
    }
    console.log("Leçons migrées !");

    // 3. Premium
    const premiumRef = collection(db, 'premium');
    for (const item of MOCK_PREMIUM) {
      await setDoc(doc(premiumRef, item.id), item);
    }
    console.log("Premium migré !");

    console.log("Migration terminée avec succès !");
  } catch (error) {
    console.error("Erreur lors de la migration :", error);
  }
};

migrateData();
