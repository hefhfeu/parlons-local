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
};
// ─────────────────────────────────────────
// SALUTATIONS MODERNES DIOULA (expressions orales)
// ─────────────────────────────────────────
export const MOCK_SALUTATIONS: WordItem[] = [
{ id: 's1', french: 'Bonjour (matin)', dioula: 'I ni sogoma', phonetic: 'i-ni-so-go-ma', category: 'salutations' },
{ id: 's2', french: 'Bonjour (journée)', dioula: 'I ni tile', phonetic: 'i-ni-ti-lé', category: 'salutations' },
{ id: 's3', french: 'Bonsoir', dioula: 'I ni wula', phonetic: 'i-ni-wu-la', category: 'salutations' },
{ id: 's4', french: 'Merci', dioula: 'I ni ce', phonetic: 'i-ni-ssè', category: 'salutations' },
{ id: 's5', french: 'Comment vas-tu ?', dioula: 'I ka kènè wa', phonetic: 'i-ka-kè-nè-wa', category: 'salutations' },
{ id: 's6', french: 'Je vais bien', dioula: 'N tora', phonetic: 'n-to-ra', category: 'salutations' },
{ id: 's7', french: 'Au revoir', dioula: 'Kà taa', phonetic: 'kà-taa', category: 'salutations' },
{ id: 's8', french: 'Bienvenu', dioula: 'Bisimila', phonetic: 'bi-si-mi-la', category: 'salutations' },
];
// ─────────────────────────────────────────
// MOTS DU DICTIONNAIRE (source vérifiée : Moussa Travélé)
// ─────────────────────────────────────────
export const MOCK_WORDS: WordItem[] = [
// Famille
{ id: 'f1', french: 'Enfant', dioula: 'Dén', phonetic: 'dèn', category: 'famille' },
{ id: 'f2', french: 'Femme', dioula: 'Moso', phonetic: 'mo-so', category: 'famille' },
{ id: 'f3', french: 'Fils', dioula: 'Den-tié', phonetic: 'dèn-tié', category: 'famille' },
{ id: 'f4', french: 'Frère', dioula: 'Koroké', phonetic: 'ko-ro-ké', category: 'famille' },
{ id: 'f5', french: 'Mère', dioula: 'Ouoloba', phonetic: 'ou-o-lo-ba', category: 'famille' },
{ id: 'f6', french: 'Père', dioula: 'Mon-ké', phonetic: 'mon-ké', category: 'famille' },
// Corps humain
{ id: 'c1', french: 'Bouche', dioula: 'Da', phonetic: 'da', category: 'corps' },
{ id: 'c2', french: 'Bras', dioula: 'Bolo', phonetic: 'bo-lo', category: 'corps' },
{ id: 'c3', french: 'Cheveu', dioula: 'Kounsi', phonetic: 'koun-si', category: 'corps' },
// Nature
{ id: 'n1', french: 'Ciel', dioula: 'Alakolo', phonetic: 'a-la-ko-lo', category: 'nature' },
{ id: 'n2', french: 'Soleil', dioula: 'Klé', phonetic: 'klé', category: 'nature' },
{ id: 'n3', french: 'Pluie', dioula: 'San-dji', phonetic: 'san-dji', category: 'nature' },
{ id: 'n4', french: 'Eau', dioula: 'Dji', phonetic: 'dji', category: 'nature' },
{ id: 'n5', french: 'Terre', dioula: 'Dougoukolo', phonetic: 'dou-gou-ko-lo',category: 'nature' },
{ id: 'n6', french: 'Lune', dioula: 'Kalo', phonetic: 'ka-lo', category: 'nature' },
// Animaux
{ id: 'a1', french: 'Cheval', dioula: 'Sô', phonetic: 'sô', category: 'animaux' },
{ id: 'a2', french: 'Chèvre', dioula: 'Bâ', phonetic: 'bâ', category: 'animaux' },
{ id: 'a3', french: 'Chien', dioula: 'Oulou', phonetic: 'ou-lou', category: 'animaux' },
{ id: 'a4', french: 'Lion', dioula: 'Diara', phonetic: 'dia-ra', category: 'animaux' },
// Couleurs
{ id: 'col1', french: 'Blanc', dioula: 'Diéman', phonetic: 'dié-man', category: 'couleurs' },
{ id: 'col2', french: 'Noir', dioula: 'Finman', phonetic: 'fin-man', category: 'couleurs' },
{ id: 'col3', french: 'Rouge', dioula: 'Blé', phonetic: 'blé', category: 'couleurs' },
// Chiffres
{ id: 'ch1', french: 'Un', dioula: 'Kèlén', phonetic: 'kè-lèn', category: 'chiffres' },
{ id: 'ch2', french: 'Deux', dioula: 'Fila', phonetic: 'fi-la', category: 'chiffres' },
{ id: 'ch3', french: 'Cinq', dioula: 'Dourou', phonetic: 'dou-rou', category: 'chiffres' },
// Actions
{ id: 'ac1', french: 'Aimer', dioula: 'Dia', phonetic: 'dia', category: 'actions' },
{ id: 'ac2', french: 'Aller', dioula: 'Ta', phonetic: 'ta', category: 'actions' },
{ id: 'ac3', french: 'Apprendre', dioula: 'Kalan', phonetic: 'ka-lan', category: 'actions' },
{ id: 'ac4', french: 'Boire', dioula: 'Mi', phonetic: 'mi', category: 'actions' },
{ id: 'ac5', french: 'Comprendre', dioula: 'Famou', phonetic: 'fa-mou', category: 'actions' },
{ id: 'ac6', french: 'Donner', dioula: 'Gni', phonetic: 'gni', category: 'actions' },
{ id: 'ac7', french: 'Voir', dioula: 'Yé', phonetic: 'yé', category: 'actions' },
{ id: 'ac8', french: 'Parler', dioula: 'Kouma', phonetic: 'kou-ma', category: 'actions' },
// Maison & Village
{ id: 'm1', french: 'Maison', dioula: 'So', phonetic: 'so', category: 'maison' },
{ id: 'm2', french: 'Village', dioula: 'Dougou', phonetic: 'dou-gou', category: 'maison' },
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
];
// Toutes les données fusionnées pour la recherche globale
export const ALL_MOCK_DATA: WordItem[] = [...MOCK_SALUTATIONS, ...MOCK_WORDS];
