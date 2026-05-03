// src/mock/premium.ts
export type PremiumContent = {
  id: string;
  title: string;
  description: string;
  icon: string;
  type: 'Conte' | 'Recette';
  cost: number;
  body: string; // Le texte intégral du conte ou les étapes de la recette
};

export const MOCK_PREMIUM: PremiumContent[] = [
  {
    id: 'p1',
    title: 'L\'Araignée et l\'Hyène',
    description: 'Un conte traditionnel Dioula plein de sagesse et de ruse.',
    icon: '🕷️',
    type: 'Conte',
    cost: 100,
    body: `Il était une fois, dans un petit village au cœur de la savane, une araignée nommée Nanzi et une hyène nommée Suruku.\n\nNanzi était petite, mais elle possédait une intelligence plus grande que tous les animaux de la brousse. Suruku, elle, était forte, mais son estomac commandait souvent sa tête...\n\nUn jour, alors que la famine frappait la région, Nanzi proposa un marché à Suruku : "Allons pêcher ensemble, mais promettons de partager équitablement le butin."\n\nCe que Suruku ne savait pas, c'est que Nanzi avait déjà un plan pour garder les plus gros poissons pour sa famille...`,
  },
  {
    id: 'p2',
    title: 'Le secret du Riz Gras',
    description: 'Apprenez le vocabulaire de la cuisine à travers cette recette emblématique.',
    icon: '🥘',
    type: 'Recette',
    cost: 100,
    body: `Le Riz Gras est le plat de fête par excellence. Voici comment le réussir à la mode traditionnelle :\n\n1. Ingrédients : 1kg de riz long grain, 500g de viande de bœuf, 3 oignons, 4 tomates fraîches, huile d'arachide, sel, piment et le mélange d'épices locales.\n\n2. Préparation : Faites dorer la viande dans l'huile chaude. Ajoutez les oignons hachés et la tomate. Laissez mijoter jusqu'à obtenir une sauce onctueuse.\n\n3. Cuisson du riz : Versez l'eau (la mesure doit être précise : 1.5 volume d'eau pour 1 volume de riz). Quand l'eau bout, ajoutez le riz lavé.\n\n4. Le Secret : Couvrez hermétiquement avec une feuille de papier aluminium ou un sachet propre pour que la vapeur cuise le grain à cœur sans le coller.`,
  },
];
