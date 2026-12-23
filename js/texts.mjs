// All the text of the interface. To translate the app, this is the only file to change
// (plus the startup message in index.html, which must show up even without JavaScript).

export const texts = {
  appName: 'MyOwn-TierMaker',

  // Tiers
  addTier: 'Add tier',
  newTierName: 'New',
  tierLabel: (name) => `${name} tier`,
  tierSettings: (name) => `Settings for ${name} tier`,
  tierDialogTitle: 'Tier settings',
  tierName: 'Name',
  tierColor: 'Color',
  moveUp: 'Move up',
  moveDown: 'Move down',
  deleteTier: 'Delete tier',
  deleteTierHint: 'Its items will go back to Unranked.',
  done: 'Done',

  // Items
  unranked: 'Unranked',
  newText: 'Text to rank',
  add: 'Add',
  emptyHint: 'Add some text, then drag it into a tier. You can also tap it, then tap the tier you want.',

  // Moving without dragging
  moveTitle: (name) => `Move “${name}” to:`,
  deleteItem: 'Delete',
  cancel: 'Cancel',

  // Messages for screen readers
  itemAdded: (name) => `${name} added to Unranked`,
  itemMoved: (name, zone) => `${name} moved to ${zone}`,
  itemDeleted: (name) => `${name} deleted`,
  tierDeleted: (name) => `${name} tier deleted`,
};
