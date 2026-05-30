// src/mock/lessons.ts
// ParlonsLocal — Données pour les leçons interactives

export type LessonContent = {
  id: string;
  type: 'concept' | 'vocabulary' | 'quiz';
  title: string;
  content: string;
  dioula?: string;
  french?: string;
  phonetic?: string;
  options?: string[];
  correctAnswer?: string;
};

export type Lesson = {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: string;
  durationMin: number;
  tokensReward: number;
  contents: LessonContent[];
};

export const MOCK_LESSONS: Lesson[] = [
  {
    id: 'l1',
    title: 'Les Salutations',
    description: 'Apprenez les bases pour dire bonjour selon le moment de la journée.',
    icon: '👋',
    category: 'Bases',
    durationMin: 3,
    tokensReward: 15,
    contents: [
      {
        id: 'c1_1',
        type: 'concept',
        title: 'Le principe de salutation',
        content: 'En Dioula, la salutation est extrêmement importante. On salue toujours avant de commencer une discussion. La forme change selon le moment de la journée.',
      },
      {
        id: 'c1_2',
        type: 'vocabulary',
        title: 'Le matin',
        content: 'S\'utilise du lever du soleil jusqu\'à midi.',
        dioula: 'I ni sɔgɔma',
        french: 'Bonjour (matin)',
        phonetic: 'i-ni-so-go-ma',
      },
      {
        id: 'c1_3',
        type: 'vocabulary',
        title: 'L\'après-midi',
        content: 'S\'utilise de midi jusqu\'au coucher du soleil.',
        dioula: 'I ni tile',
        french: 'Bonjour (après-midi)',
        phonetic: 'i-ni-ti-lé',
      },
      {
        id: 'c1_4',
        type: 'vocabulary',
        title: 'Le soir',
        content: 'S\'utilise à la tombée de la nuit.',
        dioula: 'I ni su',
        french: 'Bonsoir',
        phonetic: 'i-ni-sou',
      },
      {
        id: 'c1_5',
        type: 'quiz',
        title: 'Testez-vous !',
        content: 'Comment dit-on "Bonjour" le matin ?',
        options: ['I ni sɔgɔma', 'I ni su', 'I ni tile'],
        correctAnswer: 'I ni sɔgɔma',
      },
      {
        id: 'c1_6',
        type: 'quiz',
        title: 'Testez-vous encore !',
        content: 'Que signifie "I ni su" ?',
        options: ['Bonne nuit', 'Bonsoir', 'Au revoir'],
        correctAnswer: 'Bonsoir',
      }
    ],
  },
  {
    id: 'l2',
    title: 'La Famille',
    description: 'Le vocabulaire essentiel pour désigner les membres de la famille.',
    icon: '👨‍👩‍👧‍👦',
    category: 'Vocabulaire',
    durationMin: 4,
    tokensReward: 20,
    contents: [
      {
        id: 'c2_1',
        type: 'vocabulary',
        title: 'Le père',
        content: 'Désigne le père ou l\'oncle paternel.',
        dioula: 'Fa',
        french: 'Père',
        phonetic: 'fa',
      },
      {
        id: 'c2_2',
        type: 'vocabulary',
        title: 'La mère',
        content: 'Désigne la mère biologique.',
        dioula: 'Ba',
        french: 'Mère',
        phonetic: 'ba',
      },
      {
        id: 'c2_3',
        type: 'vocabulary',
        title: 'L\'enfant',
        content: 'Désigne un enfant (fils ou fille).',
        dioula: 'Den',
        french: 'Enfant',
        phonetic: 'dèn',
      },
      {
        id: 'c2_4',
        type: 'quiz',
        title: 'Testez-vous !',
        content: 'Que signifie "Fa" ?',
        options: ['Mère', 'Père', 'Enfant'],
        correctAnswer: 'Père',
      },
      {
        id: 'c2_5',
        type: 'quiz',
        title: 'Un dernier effort',
        content: 'Comment dire "Enfant" en Dioula ?',
        options: ['Fa', 'Ba', 'Den'],
        correctAnswer: 'Den',
      }
    ],
  },
  {
    id: 'l3',
    title: 'Au marché',
    description: 'Mots et expressions pour faire des achats.',
    icon: '🛍️',
    category: 'Pratique',
    durationMin: 5,
    tokensReward: 25,
    contents: [
      {
        id: 'c3_1',
        type: 'vocabulary',
        title: 'L\'argent',
        content: 'Terme générique pour parler d\'argent.',
        dioula: 'Wari',
        french: 'Argent',
        phonetic: 'wa-ri',
      },
      {
        id: 'c3_2',
        type: 'quiz',
        title: 'Testez-vous !',
        content: 'Comment demander le prix ? (C\'est combien ?)',
        options: ['Joli ?', 'Wari ?', 'Ba ?'],
        correctAnswer: 'Joli ?',
      }
    ]
  },
  {
    id: 'l4',
    title: 'Au Restaurant',
    description: 'Apprenez le vocabulaire de la nourriture et comment passer commande.',
    icon: '🍽️',
    category: 'Pratique',
    durationMin: 6,
    tokensReward: 30,
    contents: [
      {
        id: 'c4_1',
        type: 'vocabulary',
        title: 'L\'Eau',
        content: 'Indispensable pour étancher la soif.',
        dioula: 'Dji',
        french: 'Eau',
        phonetic: 'dji',
      },
      {
        id: 'c4_2',
        type: 'vocabulary',
        title: 'La Viande',
        content: 'Très appréciée dans les plats locaux.',
        dioula: 'Sogo',
        french: 'Viande',
        phonetic: 'so-go',
      },
      {
        id: 'c4_3',
        type: 'vocabulary',
        title: 'Le Riz',
        content: 'La base de l\'alimentation de la région.',
        dioula: 'Malo',
        french: 'Riz',
        phonetic: 'ma-lo',
      },
      {
        id: 'c4_4',
        type: 'quiz',
        title: 'Testez-vous !',
        content: 'Comment dit-on "Viande" ?',
        options: ['Malo', 'Sogo', 'Dji'],
        correctAnswer: 'Sogo',
      },
      {
        id: 'c4_5',
        type: 'quiz',
        title: 'Encore un petit effort',
        content: 'Que veut dire "Dji" ?',
        options: ['Lait', 'Poisson', 'Eau'],
        correctAnswer: 'Eau',
      }
    ]
  }
];
