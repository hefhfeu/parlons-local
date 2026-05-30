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
  {
    id: 'p3',
    title: 'Le Lièvre et le Lion',
    description: 'Un conte traditionnel montrant comment la ruse l\'emporte sur la force brute.',
    icon: '🐇',
    type: 'Conte',
    cost: 150,
    body: `Il y a bien longtemps, le Lion, roi de la savane, terrorisait tous les animaux en exigeant un tribut quotidien.\n\nLe Lièvre (souvent appelé N'Golo), fatigué de cette tyrannie, décida d'utiliser son intelligence. Un jour, alors que c'était son tour d'être dévoré, il se présenta devant le Lion avec des heures de retard, l'air essoufflé et terrifié.\n\n"Pardonnez-moi, ô Roi !" dit le Lièvre. "En venant vous voir, j'ai été arrêté par un autre Lion, plus gros et plus féroce que vous, qui prétend être le vrai maître de la savane !"\n\nFou de rage et d'orgueil, le Lion exigea qu'on le mène à cet imposteur. Le Lièvre le conduisit au bord d'un puits profond et lui dit de regarder au fond.\n\nLe Lion vit son propre reflet dans l'eau claire. Croyant voir son rival, il rugit, et son écho lui répondit. Rendu furieux par cette provocation, le Lion sauta dans le puits pour combattre l'ennemi... et on ne le revit plus jamais.\n\nC'est ainsi que, par la simple ruse, le petit Lièvre sauva tous les animaux de la savane.`,
  }
];
