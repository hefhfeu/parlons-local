import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';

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

async function printCollections() {
  console.log("=== RÉCUPÉRATION DES DONNÉES FIRESTORE EN DIRECT ===");
  
  const collections = ['dictionary', 'lessons', 'premium', 'videos'];
  
  for (const colName of collections) {
    try {
      const colRef = collection(db, colName);
      const snapshot = await getDocs(colRef);
      console.log(`\n📂 Collection: "${colName}" (${snapshot.size} documents)`);
      
      const docs = snapshot.docs.slice(0, 5); // Afficher les 5 premiers
      docs.forEach(doc => {
        const data = doc.data();
        if (colName === 'dictionary') {
          console.log(`  - [${doc.id}] ${data.french} ➔ ${data.dioula} (${data.category})`);
        } else if (colName === 'lessons') {
          console.log(`  - [${doc.id}] Leçon: "${data.title}"`);
        } else if (colName === 'premium') {
          console.log(`  - [${doc.id}] Premium [${data.type}]: "${data.title}" (Coût: ${data.cost} jetons)`);
        } else if (colName === 'videos') {
          console.log(`  - [${doc.id}] Vidéo: "${data.title}" (YouTube ID: ${data.videoId})`);
        }
      });
      if (snapshot.size > 5) {
        console.log(`  ... et ${snapshot.size - 5} autres documents.`);
      }
    } catch (error) {
      console.error(`❌ Erreur dans "${colName}":`, error.message);
    }
  }
  process.exit(0);
}

printCollections();
