// constants/theme.ts
// Design System ParlonsLocal — Source unique de vérité
// J-Crafters Studio — 2026

import { TextStyle } from 'react-native';

export const COLORS = {
  primary: '#C0622F',
  secondary: '#D4A017',
  dark: '#1A0A00',
  background: '#FFF8F0',
  surface: '#F5E6D3',
  surfaceLight: '#FEF3E8',
  success: '#4A7C59',
  error: '#E8453C',
  border: '#E0C9A6',
  text: '#1A0A00',
  textMuted: '#888780',
  textLight: '#B4B2A9',
  white: '#FFFFFF',
  black: '#000000',
};

export const GRADIENTS = {
  splash: ['#C0622F', '#D4A017', '#F4A460'],
  card: ['#FFF8F0', '#F5E6D3'],
  dark: ['#1A0A00', '#2D1200'],
} as const;

export const FONTS = {
  appTitle: { fontSize: 36, fontWeight: '700', fontFamily: 'Georgia' } as TextStyle,
  screenTitle: { fontSize: 22, fontWeight: '700' } as TextStyle,
  sectionTitle: { fontSize: 18, fontWeight: '600' } as TextStyle,
  body: { fontSize: 14, fontWeight: '400', lineHeight: 22 } as TextStyle,
  wordDioula: { fontSize: 18, fontWeight: '700', fontFamily: 'Georgia' } as TextStyle,
  phonetic: { fontSize: 12, fontWeight: '400', fontStyle: 'italic' } as TextStyle,
  label: { fontSize: 11, fontWeight: '400' } as TextStyle,
  caption: { fontSize: 10, fontWeight: '400' } as TextStyle,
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
  card: { 
    shadowColor: '#1A0A00', 
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.10, 
    shadowRadius: 8, 
    elevation: 4 
  },
  modal: { 
    shadowColor: '#1A0A00', 
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18, 
    shadowRadius: 16, 
    elevation: 10 
  },
};
