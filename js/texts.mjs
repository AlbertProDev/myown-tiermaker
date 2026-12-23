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
  add: 'Add text',
  emptyHint: 'You can also drop image files anywhere on this page, or paste an image. Then drag it into a tier, or tap it and tap the tier you want.',

  // Images
  addImages: 'Add images',
  addingImages: (index, total) => `Adding images: ${index} of ${total}`,
  imagesAdded: (count) => `${count} images added`,
  imagesSkipped: (names) => {
    const shown = names.slice(0, 5).join(', ') + (names.length > 5 ? ` and ${names.length - 5} more` : '');
    return `Not added, because the app cannot read them as images: ${shown}. It accepts PNG, JPEG, GIF, WebP, AVIF and BMP files.`;
  },
  close: 'Close',

  // Tile shape and image framing
  tileShape: 'Tile shape',
  shapeSquare: 'Square',
  shapePortrait: 'Portrait',
  shapeLandscape: 'Landscape',
  imageFit: 'Images',
  fitFill: 'Fill tile',
  fitWhole: 'Whole image',
  adjustItem: 'Adjust image',
  cropTitle: (name) => `Adjust “${name}”`,
  cropFrame: 'Image framing. Use the arrow keys to move the image.',
  cropHint: 'Drag the image to move it.',
  zoom: 'Zoom',
  position: (index, total) => `${index} of ${total}`,
  previous: 'Previous',
  next: 'Next',
  reset: 'Reset',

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
