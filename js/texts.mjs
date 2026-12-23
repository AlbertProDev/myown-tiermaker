// Tous les textes de l'interface. Pour traduire l'application, c'est le seul fichier à modifier
// (avec le message de démarrage d'index.html, qui doit s'afficher même sans JavaScript).
// \u00a0 est une espace insécable : elle évite un retour à la ligne avant « : » ou après « « ».

export const texts = {
  appName: 'MyOwn-TierMaker',

  // Tiers
  addTier: 'Ajouter un tier',
  newTierName: 'Nouveau',
  tierLabel: (name) => `Tier ${name}`,
  tierSettings: (name) => `Réglages du tier ${name}`,
  tierDialogTitle: 'Réglages du tier',
  tierName: 'Nom',
  tierColor: 'Couleur',
  moveUp: 'Monter',
  moveDown: 'Descendre',
  deleteTier: 'Supprimer ce tier',
  deleteTierHint: 'Ses éléments retourneront dans «\u00a0Non classées\u00a0».',
  done: 'Terminé',

  // Éléments
  unranked: 'Non classées',
  newText: 'Texte à classer',
  add: 'Ajouter',
  emptyHint: 'Ajoutez un texte, puis glissez-le dans un tier. Vous pouvez aussi le toucher, puis toucher le tier voulu.',

  // Déplacement sans glisser
  moveTitle: (name) => `Déplacer «\u00a0${name}\u00a0» vers\u00a0:`,
  deleteItem: 'Supprimer',
  cancel: 'Annuler',

  // Messages lus par les lecteurs d'écran
  itemAdded: (name) => `${name} ajouté dans Non classées`,
  itemMoved: (name, zone) => `${name} déplacé dans ${zone}`,
  itemDeleted: (name) => `${name} supprimé`,
  tierDeleted: (name) => `Tier ${name} supprimé`,
};
