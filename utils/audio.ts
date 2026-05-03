// utils/audio.ts
import * as Speech from 'expo-speech';

/**
 * Lit un texte à voix haute.
 * @param text Le texte à lire
 * @param lang La langue ('fr' pour français, 'en' pour anglais, etc.)
 */
export const speak = (text: string, lang: string = 'fr') => {
  Speech.speak(text, {
    language: lang,
    pitch: 1.0,
    rate: 0.9, // Un peu plus lent pour une meilleure compréhension
  });
};

/**
 * Arrête toutes les lectures en cours
 */
export const stopSpeaking = () => {
  Speech.stop();
};
