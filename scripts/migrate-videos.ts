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
  }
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
