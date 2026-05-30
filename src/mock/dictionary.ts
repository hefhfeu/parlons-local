// mock/dictionary.js
// SOURCE OFFICIELLE : Petit Dictionnaire Français-Bambara et Bambara-Français
// Auteur : Moussa Travélé — Librairie Paul Geuthner, Paris
// NOTE : Les salutations courantes (Bonjour, Bonsoir...) sont des expressions
// orales Dioula modernes absentes du dictionnaire écrit — listées séparément.
export type WordItem = {
  id: string;
  french: string;
  dioula: string;
  phonetic: string;
  category: string;
  emoji: string;
};
// ─────────────────────────────────────────
// SALUTATIONS MODERNES DIOULA (expressions orales)
// ─────────────────────────────────────────
export const MOCK_SALUTATIONS: WordItem[] = [
{ id: 's1', french: 'Bonjour (matin)', dioula: 'I ni sogoma', phonetic: 'i-ni-so-go-ma', category: 'salutations', emoji: '☀️' },
{ id: 's2', french: 'Bonjour (journée)', dioula: 'I ni tile', phonetic: 'i-ni-ti-lé', category: 'salutations', emoji: '🌤️' },
{ id: 's3', french: 'Bonsoir', dioula: 'I ni wula', phonetic: 'i-ni-wu-la', category: 'salutations', emoji: '🌙' },
{ id: 's4', french: 'Merci', dioula: 'I ni ce', phonetic: 'i-ni-ssè', category: 'salutations', emoji: '🙏' },
{ id: 's5', french: 'Comment vas-tu ?', dioula: 'I ka kènè wa', phonetic: 'i-ka-kè-nè-wa', category: 'salutations', emoji: '❓' },
{ id: 's6', french: 'Je vais bien', dioula: 'N tora', phonetic: 'n-to-ra', category: 'salutations', emoji: '👍' },
{ id: 's7', french: 'Au revoir', dioula: 'Kà taa', phonetic: 'kà-taa', category: 'salutations', emoji: '👋' },
{ id: 's8', french: 'Bienvenu', dioula: 'Bisimila', phonetic: 'bi-si-mi-la', category: 'salutations', emoji: '🤝' },
];
// ─────────────────────────────────────────
// MOTS DU DICTIONNAIRE (source vérifiée : Moussa Travélé)
// ─────────────────────────────────────────
export const MOCK_WORDS: WordItem[] = [
// Famille
{ id: 'f1', french: 'Enfant', dioula: 'Dén', phonetic: 'dèn', category: 'famille', emoji: '👶' },
{ id: 'f2', french: 'Femme', dioula: 'Moso', phonetic: 'mo-so', category: 'famille', emoji: '👩' },
{ id: 'f3', french: 'Fils', dioula: 'Den-tié', phonetic: 'dèn-tié', category: 'famille', emoji: '👦' },
{ id: 'f4', french: 'Frère', dioula: 'Koroké', phonetic: 'ko-ro-ké', category: 'famille', emoji: '👨‍💼' },
{ id: 'f5', french: 'Mère', dioula: 'Ouoloba', phonetic: 'ou-o-lo-ba', category: 'famille', emoji: '🤱' },
{ id: 'f6', french: 'Père', dioula: 'Mon-ké', phonetic: 'mon-ké', category: 'famille', emoji: '👨' },
// Corps humain
{ id: 'c1', french: 'Bouche', dioula: 'Da', phonetic: 'da', category: 'corps', emoji: '👄' },
{ id: 'c2', french: 'Bras', dioula: 'Bolo', phonetic: 'bo-lo', category: 'corps', emoji: '🦾' },
{ id: 'c3', french: 'Cheveu', dioula: 'Kounsi', phonetic: 'koun-si', category: 'corps', emoji: '💇' },
// Nature
{ id: 'n1', french: 'Ciel', dioula: 'Alakolo', phonetic: 'a-la-ko-lo', category: 'nature', emoji: '🌌' },
{ id: 'n2', french: 'Soleil', dioula: 'Klé', phonetic: 'klé', category: 'nature', emoji: '☀️' },
{ id: 'n3', french: 'Pluie', dioula: 'San-dji', phonetic: 'san-dji', category: 'nature', emoji: '🌧️' },
{ id: 'n4', french: 'Eau', dioula: 'Dji', phonetic: 'dji', category: 'nature', emoji: '💧' },
{ id: 'n5', french: 'Terre', dioula: 'Dougoukolo', phonetic: 'dou-gou-ko-lo', category: 'nature', emoji: '🌍' },
{ id: 'n6', french: 'Lune', dioula: 'Kalo', phonetic: 'ka-lo', category: 'nature', emoji: '🌙' },
// Animaux
{ id: 'a1', french: 'Cheval', dioula: 'Sô', phonetic: 'sô', category: 'animaux', emoji: '🐎' },
{ id: 'a2', french: 'Chèvre', dioula: 'Bâ', phonetic: 'bâ', category: 'animaux', emoji: '🐐' },
{ id: 'a3', french: 'Chien', dioula: 'Oulou', phonetic: 'ou-lou', category: 'animaux', emoji: '🐕' },
{ id: 'a4', french: 'Lion', dioula: 'Diara', phonetic: 'dia-ra', category: 'animaux', emoji: '🦁' },
// Couleurs
{ id: 'col1', french: 'Blanc', dioula: 'Diéman', phonetic: 'dié-man', category: 'couleurs', emoji: '⚪' },
{ id: 'col2', french: 'Noir', dioula: 'Finman', phonetic: 'fin-man', category: 'couleurs', emoji: '⚫' },
{ id: 'col3', french: 'Rouge', dioula: 'Blé', phonetic: 'blé', category: 'couleurs', emoji: '🔴' },
// Chiffres
{ id: 'ch1', french: 'Un', dioula: 'Kèlén', phonetic: 'kè-lèn', category: 'chiffres', emoji: '1️⃣' },
{ id: 'ch2', french: 'Deux', dioula: 'Fila', phonetic: 'fi-la', category: 'chiffres', emoji: '2️⃣' },
{ id: 'ch3', french: 'Cinq', dioula: 'Dourou', phonetic: 'dou-rou', category: 'chiffres', emoji: '5️⃣' },
// Actions
{ id: 'ac1', french: 'Aimer', dioula: 'Dia', phonetic: 'dia', category: 'actions', emoji: '❤️' },
{ id: 'ac2', french: 'Aller', dioula: 'Ta', phonetic: 'ta', category: 'actions', emoji: '🚶' },
{ id: 'ac3', french: 'Apprendre', dioula: 'Kalan', phonetic: 'ka-lan', category: 'actions', emoji: '📚' },
{ id: 'ac4', french: 'Boire', dioula: 'Mi', phonetic: 'mi', category: 'actions', emoji: '🥤' },
{ id: 'ac5', french: 'Comprendre', dioula: 'Famou', phonetic: 'fa-mou', category: 'actions', emoji: '💡' },
{ id: 'ac6', french: 'Donner', dioula: 'Gni', phonetic: 'gni', category: 'actions', emoji: '🎁' },
{ id: 'ac7', french: 'Voir', dioula: 'Yé', phonetic: 'yé', category: 'actions', emoji: '👁️' },
{ id: 'ac8', french: 'Parler', dioula: 'Kouma', phonetic: 'kou-ma', category: 'actions', emoji: '🗣️' },
// Maison & Village
{ id: 'm1', french: 'Maison', dioula: 'So', phonetic: 'so', category: 'maison', emoji: '🏠' },
{ id: 'm2', french: 'Village', dioula: 'Dougou', phonetic: 'dou-gou', category: 'maison', emoji: '🏘️' },
// Nourriture
{ id: 'no1', french: 'Viande', dioula: 'Sogo', phonetic: 'so-go', category: 'nourriture', emoji: '🥩' },
{ id: 'no2', french: 'Riz', dioula: 'Malo', phonetic: 'ma-lo', category: 'nourriture', emoji: '🍚' },
{ id: 'no3', french: 'Lait', dioula: 'Nono', phonetic: 'no-no', category: 'nourriture', emoji: '🥛' },
{ id: 'no4', french: 'Poisson', dioula: 'Diégué', phonetic: 'dié-gué', category: 'nourriture', emoji: '🐟' },
{ id: 'no5', french: 'Sel', dioula: 'Kogo', phonetic: 'ko-go', category: 'nourriture', emoji: '🧂' },
// Vêtements
{ id: 'v1', french: 'Habit', dioula: 'Fani', phonetic: 'fa-ni', category: 'vetements', emoji: '👕' },
{ id: 'v2', french: 'Pantalon', dioula: 'Kourousi', phonetic: 'kou-rou-si', category: 'vetements', emoji: '👖' },
{ id: 'v3', french: 'Chaussure', dioula: 'Sabara', phonetic: 'sa-ba-ra', category: 'vetements', emoji: '👞' },
{ id: 'v4', french: 'Chapeau', dioula: 'Fougoulan', phonetic: 'fou-gou-lan', category: 'vetements', emoji: '🧢' },
// Émotions
{ id: 'e1', french: 'Peur', dioula: 'Siran', phonetic: 'si-ran', category: 'emotions', emoji: '😨' },
{ id: 'e2', french: 'Joie', dioula: 'Nisondiya', phonetic: 'ni-son-di-ya', category: 'emotions', emoji: '😄' },
{ id: 'e3', french: 'Colère', dioula: 'Dimin', phonetic: 'di-min', category: 'emotions', emoji: '😡' },
{ id: 'e4', french: 'Honte', dioula: 'Malo', phonetic: 'ma-lo', category: 'emotions', emoji: '😳' },
];
// Toutes les catégories disponibles dans l'app
export const MOCK_CATEGORIES = [
{ key: 'salutations', label: 'Salutations', icon: '👋' },
{ key: 'famille', label: 'Famille', icon: '👨‍👩‍👧' },
{ key: 'corps', label: 'Corps', icon: '🧍' },
{ key: 'nature', label: 'Nature', icon: '🌿' },
{ key: 'animaux', label: 'Animaux', icon: '🐾' },
{ key: 'couleurs', label: 'Couleurs', icon: '🎨' },
{ key: 'chiffres', label: 'Chiffres', icon: '🔢' },
{ key: 'actions', label: 'Actions', icon: '⚡' },
{ key: 'maison', label: 'Maison', icon: '🏠' },
{ key: 'nourriture', label: 'Nourriture', icon: '🍲' },
{ key: 'vetements', label: 'Vêtements', icon: '👕' },
{ key: 'emotions', label: 'Émotions', icon: '😊' },
{ key: 'commerce', label: 'Commerce', icon: '💼' },
{ key: 'sante', label: 'Santé', icon: '🏥' },
{ key: 'religion', label: 'Religion', icon: '🕌' },
{ key: 'metiers', label: 'Métiers', icon: '⚒️' },
];
// Toutes les données fusionnées pour la recherche globale
export const ALL_MOCK_DATA: WordItem[] = [...MOCK_SALUTATIONS, ...MOCK_WORDS];
