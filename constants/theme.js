// constants/theme.js
// Design System ParlonsLocal — Source unique de vérité
// J-Crafters Studio — 2026
export const COLORS = {
primary: '#C0622F', // Terracotta — boutons, CTA, accents
secondary: '#D4A017', // Or Sahel — jetons, badges, récompenses
dark: '#1A0A00', // Nuit Africaine — texte, dark mode
background: '#FFF8F0', // Crème Baobab — fond light mode
surface: '#F5E6D3', // Sable Clair — cartes, sections
surfaceLight: '#FEF3E8', // Sable Doux — chips, tags
success: '#4A7C59', // Vert Forêt — succès, maîtrisé
error: '#E8453C', // Rouge Kola — erreurs, alertes
border: '#E0C9A6', // Sable Doré — bordures, séparateurs
text: '#1A0A00', // Texte principal
textMuted: '#888780', // Texte secondaire, placeholders
textLight: '#B4B2A9', // Texte désactivé, hints
white: '#FFFFFF', // Blanc pur
};
export const GRADIENTS = {
splash: ['#C0622F', '#D4A017', '#F4A460'], // Terracotta → Or → Sable
card: ['#FFF8F0', '#F5E6D3'], // Crème → Sable
dark: ['#1A0A00', '#2D1200'], // Nuit → Brun
};
export const FONTS = {
appTitle: { fontSize: 36, fontWeight: '700', fontFamily: 'Georgia' },
screenTitle: { fontSize: 22, fontWeight: '700' },
sectionTitle:{ fontSize: 18, fontWeight: '600' },
body: { fontSize: 14, fontWeight: '400', lineHeight: 22 },
wordDioula: { fontSize: 18, fontWeight: '700', fontFamily: 'Georgia' },
phonetic: { fontSize: 12, fontWeight: '400', fontStyle: 'italic' },
label: { fontSize: 11, fontWeight: '400' },
caption: { fontSize: 10, fontWeight: '400' },
};
export const SPACING = {
xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48,
};
export const RADIUS = {
sm: 8, md: 12, lg: 16, xl: 24, full: 50,
};
export const HEIGHTS = {
button: 52, input: 46, chip: 32, tabBar: 64,
};
export const SHADOWS = {
card: { shadowColor:'#1A0A00', shadowOffset:{width:0,height:4},
shadowOpacity:0.10, shadowRadius:8, elevation:4 },
modal:{ shadowColor:'#1A0A00', shadowOffset:{width:0,height:8},
shadowOpacity:0.18, shadowRadius:16, elevation:10 },
};
