import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, setDoc } from 'firebase/firestore';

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

const MOCK_VIDEOS = [
  {
    id: 'v1',
    videoId: 'RTv1X1A-MDU',
    title: 'Zanga School Junior - Les Bases',
    description: 'Une excellente introduction ludique et illustrée pour s\'initier au Dioula et au Bambara.',
    category: 'Bases',
    duration: '04:15',
  },
  {
    id: 'v2',
    videoId: 'DtbbhJOUbXY',
    title: 'Lire et écrire l\'alphabet (Zanga School)',
    description: 'Apprenez la prononciation correcte de l\'alphabet utilisé dans nos leçons.',
    category: 'Lecture',
    duration: '08:20',
  },
  {
    id: 'v3',
    videoId: 'i8Qgpd7v-ws',
    title: 'Leçon N°1 : Expressions courantes',
    description: 'Une leçon pratique pour retenir le vocabulaire de tous les jours.',
    category: 'Pratique',
    duration: '05:30',
  },
  {
    id: 'v4',
    videoId: 'XMSXKd7xGTQ',
    title: 'Les Salutations en Dioula',
    description: 'Apprenez à saluer et à vous présenter en Dioula comme un natif : bonjour, bonsoir, comment vas-tu ?',
    category: 'Salutations',
    duration: '06:45',
  },
  {
    id: 'v5',
    videoId: 'MZ9guW5lKWg',
    title: 'Apprendre à Compter (Partie 1) — Zanga School',
    description: 'De zéro à un milliard ! Apprenez les nombres en Dioula, Bambara et Malinké avec des exemples progressifs.',
    category: 'Chiffres',
    duration: '18:40',
  },
  {
    id: 'v6',
    videoId: 'JbXLTKNxnk8',
    title: 'Compter l\'Argent — Franc CFA en Bambara',
    description: 'Apprenez à compter l\'argent et à parler de prix en Bambara/Dioula : indispensable pour le marché !',
    category: 'Chiffres',
    duration: '14:05',
  },
  {
    id: 'v7',
    videoId: 'JLwOt6RlAB8',
    title: 'Comment se Présenter en Bambara (Partie 1)',
    description: 'Apprenez à vous présenter : votre nom, votre âge, votre origine et votre profession en Bambara/Dioula.',
    category: 'Pratique',
    duration: '12:30',
  },
  {
    id: 'v8',
    videoId: 'cLOD00OU07c',
    title: 'Comment se Présenter en Bambara (Partie 2)',
    description: 'La suite de la leçon sur les présentations : conversations et dialogues complets en situation réelle.',
    category: 'Pratique',
    duration: '11:45',
  },
];

export const migrateVideos = async () => {
  console.log("Migration des vidéos...");
  try {
    const videosRef = collection(db, 'videos');
    for (const video of MOCK_VIDEOS) {
      await setDoc(doc(videosRef, video.id), video);
    }
    console.log("Vidéos migrées !");
  } catch (error) {
    console.error("Erreur de migration des vidéos:", error);
  }
};

migrateVideos();
