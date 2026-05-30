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

const wordsBatchA = [
  {
    "id": "a1",
    "french": "Abaisser",
    "dioula": "Madjigui",
    "phonetic": "ma-dji-gui",
    "category": "actions",
    "emoji": "⬇️"
  },
  {
    "id": "a2",
    "french": "Abaisser (s')",
    "dioula": "Yéré-madjigui",
    "phonetic": "yé-ré-ma-dji-gui",
    "category": "actions",
    "emoji": "🙇"
  },
  {
    "id": "a3",
    "french": "Abandonner",
    "dioula": "Fli",
    "phonetic": "fli",
    "category": "actions",
    "emoji": "🚶"
  },
  {
    "id": "a4",
    "french": "Abattoir",
    "dioula": "Bégan fâyoro",
    "phonetic": "bé-gan fâ-yo-ro",
    "category": "metiers",
    "emoji": "🔪"
  },
  {
    "id": "a5",
    "french": "Abeille",
    "dioula": "N'di-kisé",
    "phonetic": "n-di-ki-sé",
    "category": "animaux",
    "emoji": "🐝"
  },
  {
    "id": "a6",
    "french": "Ablette",
    "dioula": "N'zara",
    "phonetic": "n-za-ra",
    "category": "animaux",
    "emoji": "🐟"
  },
  {
    "id": "a7",
    "french": "Ablution",
    "dioula": "Séli-dji-ta",
    "phonetic": "sé-li-dji-ta",
    "category": "religion",
    "emoji": "💧"
  },
  {
    "id": "a8",
    "french": "Aboiement",
    "dioula": "Oulou kasi-kan",
    "phonetic": "ou-lou ka-si-kan",
    "category": "animaux",
    "emoji": "🐕"
  },
  {
    "id": "a9",
    "french": "Abondant",
    "dioula": "Chiâman",
    "phonetic": "chiâ-man",
    "category": "actions",
    "emoji": "🌾"
  },
  {
    "id": "a10",
    "french": "Abruti",
    "dioula": "Naloma",
    "phonetic": "na-lo-ma",
    "category": "emotions",
    "emoji": "😵"
  },
  {
    "id": "a11",
    "french": "Absent",
    "dioula": "Té",
    "phonetic": "té",
    "category": "actions",
    "emoji": "🚫"
  },
  {
    "id": "a12",
    "french": "Absorber",
    "dioula": "Mi",
    "phonetic": "mi",
    "category": "actions",
    "emoji": "💧"
  },
  {
    "id": "a13",
    "french": "Absurde",
    "dioula": "Sabou n'tan",
    "phonetic": "sa-bou n-tan",
    "category": "emotions",
    "emoji": "🤪"
  },
  {
    "id": "a14",
    "french": "Abus",
    "dioula": "Dan-témé",
    "phonetic": "dan-té-mé",
    "category": "actions",
    "emoji": "⚠️"
  },
  {
    "id": "a15",
    "french": "Abuseur",
    "dioula": "Danā-témé-mogo",
    "phonetic": "da-nā-té-mé-mo-go",
    "category": "metiers",
    "emoji": "👤"
  },
  {
    "id": "a16",
    "french": "Abusif",
    "dioula": "Danatéménko",
    "phonetic": "da-na-té-mén-ko",
    "category": "emotions",
    "emoji": "❌"
  },
  {
    "id": "a17",
    "french": "Accepter",
    "dioula": "Son",
    "phonetic": "son",
    "category": "actions",
    "emoji": "✅"
  },
  {
    "id": "a18",
    "french": "Accorder",
    "dioula": "Bén",
    "phonetic": "bén",
    "category": "actions",
    "emoji": "🤝"
  },
  {
    "id": "a19",
    "french": "Accouchée",
    "dioula": "Diobâto",
    "phonetic": "dio-bâ-to",
    "category": "sante",
    "emoji": "🤱"
  },
  {
    "id": "a20",
    "french": "Accoucher",
    "dioula": "Ouolo",
    "phonetic": "ouo-lo",
    "category": "sante",
    "emoji": "👶"
  },
  {
    "id": "a21",
    "french": "Achat",
    "dioula": "Sani",
    "phonetic": "sa-ni",
    "category": "commerce",
    "emoji": "🛒"
  },
  {
    "id": "a22",
    "french": "Acheter",
    "dioula": "San",
    "phonetic": "san",
    "category": "commerce",
    "emoji": "💰"
  },
  {
    "id": "a23",
    "french": "Acheteur",
    "dioula": "Sanikéla",
    "phonetic": "sa-ni-ké-la",
    "category": "commerce",
    "emoji": "🛍️"
  },
  {
    "id": "a24",
    "french": "Acide",
    "dioula": "Koumou",
    "phonetic": "kou-mou",
    "category": "nourriture",
    "emoji": "🍋"
  },
  {
    "id": "a25",
    "french": "Action",
    "dioula": "Kéko",
    "phonetic": "ké-ko",
    "category": "actions",
    "emoji": "⚡"
  },
  {
    "id": "a26",
    "french": "Accrocher",
    "dioula": "Balan",
    "phonetic": "ba-lan",
    "category": "actions",
    "emoji": "🪝"
  },
  {
    "id": "a27",
    "french": "Adorer",
    "dioula": "Kanoun",
    "phonetic": "ka-noun",
    "category": "religion",
    "emoji": "🙏"
  },
  {
    "id": "a28",
    "french": "Adoucir",
    "dioula": "Mada",
    "phonetic": "ma-da",
    "category": "actions",
    "emoji": "🕊️"
  },
  {
    "id": "a29",
    "french": "Adulte",
    "dioula": "Bâlikou",
    "phonetic": "bâ-li-kou",
    "category": "famille",
    "emoji": "🧑"
  },
  {
    "id": "a30",
    "french": "Adversaire (bataille)",
    "dioula": "Kélégnon",
    "phonetic": "ké-lé-gnon",
    "category": "actions",
    "emoji": "⚔️"
  },
  {
    "id": "a31",
    "french": "Adversaire (justice)",
    "dioula": "Kirignon",
    "phonetic": "ki-ri-gnon",
    "category": "actions",
    "emoji": "⚖️"
  },
  {
    "id": "a32",
    "french": "Affaire",
    "dioula": "Ko",
    "phonetic": "ko",
    "category": "commerce",
    "emoji": "📋"
  },
  {
    "id": "a33",
    "french": "Affliger",
    "dioula": "Dousoukasi",
    "phonetic": "dou-sou-ka-si",
    "category": "emotions",
    "emoji": "😢"
  },
  {
    "id": "a34",
    "french": "Âge",
    "dioula": "Sī",
    "phonetic": "sī",
    "category": "famille",
    "emoji": "🎂"
  },
  {
    "id": "a35",
    "french": "Agenouiller",
    "dioula": "Gnonkiri",
    "phonetic": "gnon-ki-ri",
    "category": "religion",
    "emoji": "🧎"
  },
  {
    "id": "a36",
    "french": "Agir",
    "dioula": "Ké",
    "phonetic": "ké",
    "category": "actions",
    "emoji": "🏃"
  },
  {
    "id": "a37",
    "french": "Agneau",
    "dioula": "Saga-dén",
    "phonetic": "sa-ga-dén",
    "category": "animaux",
    "emoji": "🐑"
  },
  {
    "id": "a38",
    "french": "Agnelle",
    "dioula": "Saga gouéré",
    "phonetic": "sa-ga gou-é-ré",
    "category": "animaux",
    "emoji": "🐑"
  },
  {
    "id": "a39",
    "french": "Agrandir",
    "dioula": "Labogna",
    "phonetic": "la-bog-na",
    "category": "actions",
    "emoji": "📐"
  },
  {
    "id": "a40",
    "french": "Aider",
    "dioula": "Démén",
    "phonetic": "dé-mén",
    "category": "actions",
    "emoji": "🤲"
  },
  {
    "id": "a41",
    "french": "Aïe",
    "dioula": "Aï",
    "phonetic": "aï",
    "category": "emotions",
    "emoji": "😣"
  },
  {
    "id": "a42",
    "french": "Aigle",
    "dioula": "Warasian",
    "phonetic": "wa-ra-sian",
    "category": "animaux",
    "emoji": "🦅"
  },
  {
    "id": "a43",
    "french": "Agonie",
    "dioula": "Gnimakara",
    "phonetic": "gni-ma-ka-ra",
    "category": "sante",
    "emoji": "💀"
  },
  {
    "id": "a44",
    "french": "Aiguille",
    "dioula": "Méséli",
    "phonetic": "mé-sé-li",
    "category": "vetements",
    "emoji": "🪡"
  },
  {
    "id": "a45",
    "french": "Aiguiser",
    "dioula": "Dadia",
    "phonetic": "da-dia",
    "category": "actions",
    "emoji": "🔪"
  },
  {
    "id": "a46",
    "french": "Ail",
    "dioula": "Soûmé",
    "phonetic": "soû-mé",
    "category": "nourriture",
    "emoji": "🧄"
  },
  {
    "id": "a47",
    "french": "Aile",
    "dioula": "Kaman",
    "phonetic": "ka-man",
    "category": "animaux",
    "emoji": "🐦"
  },
  {
    "id": "a48",
    "french": "Aimer",
    "dioula": "Dia",
    "phonetic": "dia",
    "category": "emotions",
    "emoji": "❤️"
  },
  {
    "id": "a49",
    "french": "Aîné",
    "dioula": "Koro",
    "phonetic": "ko-ro",
    "category": "famille",
    "emoji": "👴"
  },
  {
    "id": "a50",
    "french": "Ainsi soit-il",
    "dioula": "Amîna",
    "phonetic": "a-mî-na",
    "category": "religion",
    "emoji": "🙏"
  },
  {
    "id": "a51",
    "french": "Aire (battre le mil)",
    "dioula": "Gouenté",
    "phonetic": "gouen-té",
    "category": "nourriture",
    "emoji": "🌾"
  },
  {
    "id": "a52",
    "french": "Aisé",
    "dioula": "Fén-tigui",
    "phonetic": "fén-ti-gui",
    "category": "emotions",
    "emoji": "😌"
  },
  {
    "id": "a53",
    "french": "Aisance",
    "dioula": "Néma",
    "phonetic": "né-ma",
    "category": "emotions",
    "emoji": "✨"
  },
  {
    "id": "a54",
    "french": "Albinos",
    "dioula": "Yéfougué",
    "phonetic": "yé-fou-gué",
    "category": "corps",
    "emoji": "👤"
  },
  {
    "id": "a55",
    "french": "Allaiter",
    "dioula": "Sin-mi",
    "phonetic": "sin-mi",
    "category": "famille",
    "emoji": "🤱"
  },
  {
    "id": "a56",
    "french": "Alléger",
    "dioula": "Fiéngna",
    "phonetic": "fién-gna",
    "category": "actions",
    "emoji": "⚖️"
  },
  {
    "id": "a57",
    "french": "Aller",
    "dioula": "Tà",
    "phonetic": "tà",
    "category": "actions",
    "emoji": "🚶"
  },
  {
    "id": "a58",
    "french": "Alliance",
    "dioula": "Fourougnongna",
    "phonetic": "fou-rou-gnon-gna",
    "category": "famille",
    "emoji": "💍"
  },
  {
    "id": "a59",
    "french": "Allié",
    "dioula": "Fourougnon",
    "phonetic": "fou-rou-gnon",
    "category": "famille",
    "emoji": "🤝"
  },
  {
    "id": "a60",
    "french": "Allonger",
    "dioula": "Ladiagna",
    "phonetic": "la-dia-gna",
    "category": "actions",
    "emoji": "📏"
  },
  {
    "id": "a61",
    "french": "Allumer",
    "dioula": "Tougou",
    "phonetic": "tou-gou",
    "category": "maison",
    "emoji": "🔥"
  },
  {
    "id": "a62",
    "french": "Allumette",
    "dioula": "Takala",
    "phonetic": "ta-ka-la",
    "category": "maison",
    "emoji": "🕯️"
  },
  {
    "id": "a63",
    "french": "Amadou",
    "dioula": "Tamougou",
    "phonetic": "ta-mou-gou",
    "category": "nature",
    "emoji": "🌿"
  },
  {
    "id": "a64",
    "french": "Amant",
    "dioula": "Kamalé",
    "phonetic": "ka-ma-lé",
    "category": "famille",
    "emoji": "💑"
  },
  {
    "id": "a65",
    "french": "Amante",
    "dioula": "Mosoba",
    "phonetic": "mo-so-ba",
    "category": "famille",
    "emoji": "💏"
  },
  {
    "id": "a66",
    "french": "Ambre",
    "dioula": "Lobâna",
    "phonetic": "lo-bâ-na",
    "category": "vetements",
    "emoji": "🟡"
  },
  {
    "id": "a67",
    "french": "Âme",
    "dioula": "Ni",
    "phonetic": "ni",
    "category": "religion",
    "emoji": "✨"
  },
  {
    "id": "a68",
    "french": "Amende",
    "dioula": "Gnankini-fén",
    "phonetic": "gnan-ki-ni-fén",
    "category": "commerce",
    "emoji": "💸"
  },
  {
    "id": "a69",
    "french": "Amer",
    "dioula": "Kounaman",
    "phonetic": "kou-na-man",
    "category": "nourriture",
    "emoji": "😖"
  },
  {
    "id": "a70",
    "french": "Amertume",
    "dioula": "Kounaya",
    "phonetic": "kou-na-ya",
    "category": "emotions",
    "emoji": "😔"
  },
  {
    "id": "a71",
    "french": "Ami",
    "dioula": "Téri",
    "phonetic": "té-ri",
    "category": "famille",
    "emoji": "👫"
  },
  {
    "id": "a72",
    "french": "Amitié",
    "dioula": "Tériya",
    "phonetic": "té-ri-ya",
    "category": "emotions",
    "emoji": "🤗"
  },
  {
    "id": "a73",
    "french": "Amollir",
    "dioula": "Mâya",
    "phonetic": "mâ-ya",
    "category": "actions",
    "emoji": "🫧"
  }
];

async function runUpload() {
  console.log("=== DÉBUT D'IMPORTATION DES MOTS COMMENÇANT PAR 'A' ===");
  const dictRef = collection(db, 'dictionary');
  let count = 0;
  
  for (const word of wordsBatchA) {
    try {
      await setDoc(doc(dictRef, word.id), word);
      count++;
      console.log(`✅ [${word.id}] "${word.french}" importé avec succès !`);
    } catch (e) {
      console.error(`❌ Erreur pour [${word.id}] "${word.french}":`, e.message);
    }
  }
  
  console.log(`\n🎉 IMPORTATION RÉUSSIE : ${count}/${wordsBatchA.length} mots importés dans Firestore !`);
  process.exit(0);
}

runUpload();
