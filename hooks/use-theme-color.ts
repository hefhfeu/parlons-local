/**
 * ParlonsLocal — Hook utilitaire pour récupérer une couleur du thème.
 * Simplifié pour utiliser le design system `theme.js`.
 */

import { COLORS } from '../constants/theme.js';

export function useThemeColor(colorName: keyof typeof COLORS): string {
  return COLORS[colorName];
}
