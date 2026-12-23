// All the text of the interface. To translate the app, this is the only file to change
// (plus the startup message in index.html, which must show up even without JavaScript).

export const texts = {
  appName: 'MyOwn-TierMaker',

  lightTheme: 'Light theme',

  // Undo
  undo: 'Undo',
  redo: 'Redo',
  undone: (left) => (left ? `Undone. ${left} more to undo.` : 'Undone. Nothing left to undo.'),
  redone: (left) => (left ? `Redone. ${left} more to redo.` : 'Redone. Nothing left to redo.'),

  // Lists
  listTitle: 'List title',
  newListTitle: 'My tier list',
  copyTitle: (title) => `${title} (copy)`,
  untitled: 'Untitled list',
  myLists: 'My lists',
  newList: 'New list',
  listDetails: (count, date) => {
    const day = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
    return `${count} ${count === 1 ? 'item' : 'items'}, changed ${day}`;
  },
  duplicate: 'Duplicate',
  duplicateNamed: (title) => `Duplicate ${title}`,
  deleteNamed: (title) => `Delete ${title}`,
  deleteList: 'Delete list',
  confirmDeleteList: (title) => `Delete “${title}” and its images? This cannot be undone.`,
  listDuplicated: (title) => `${title} duplicated`,
  listDeleted: (title) => `${title} deleted`,
  listActionFailed: (reason) => `This did not work, and nothing was changed. If the current list shows “Not saved”, fix that first. (${reason})`,

  // Saving
  saving: 'Saving…',
  saved: 'Saved in this browser',
  notSaved: 'Not saved',
  retrySave: 'Try again',
  storageFull: 'Not saved: there is no space left for this site. Delete some images or lists, then try again.',
  storageFailed: (reason) => `Not saved: the browser refused to store your list. Keep this page open and try again. (${reason})`,
  loadFailed: (reason) => `Your saved lists could not be opened, so changes may not be saved. Reload the page to try again. If you are browsing privately, use a normal window. (${reason})`,
  storageProtected: 'Your lists are stored on this device, in this browser only. The browser has agreed to keep them.',
  storageNotProtected: 'Your lists are stored on this device, in this browser only. The browser may delete them if the device runs out of space, so export the ones you want to keep safe.',

  // Export
  exportList: 'Export',
  pictureTitle: 'Picture',
  pictureHint: 'A high definition PNG image of the tier list, to share it.',
  showTitle: 'Show the title',
  showUnranked: 'Include unranked items',
  savePicture: 'Save picture',
  drawing: (index, total) => `Drawing the picture: image ${index} of ${total}`,
  pictureExported: (fileName, width, height) => `Saved as “${fileName}” (${width} × ${height} pixels)`,
  fileTitle: 'Tier list file',
  fileHint: 'The whole list with its original images, to keep a backup or open it in another browser.',
  saveFile: 'Save .tierlist file',
  exporting: 'Preparing the file…',
  listExported: (fileName) => `Saved as “${fileName}”, with the original images.`,
  exportFailed: (reason) => `This list was not exported: ${reason}`,

  // Import
  importList: 'Import a list',
  importing: (fileName) => `Checking “${fileName}”…`,
  importingImages: (fileName, index, total) => `Checking “${fileName}”: image ${index} of ${total}`,
  imported: (titles) => `Imported as ${titles.length === 1 ? 'a new list' : 'new lists'}: ${titles.join(', ')}`,
  importFailed: (fileName, reason) => `“${fileName}” was not imported: ${reason} Your lists have not changed.`,
  fileErrors: {
    notZip: () => 'it is not a .tierlist file.',
    damaged: () => 'the file is damaged, incomplete or protected by a password.',
    noDescription: () => 'it does not contain a tier list (there is no tierlist.json inside).',
    invalidJson: () => 'its tierlist.json is not valid JSON.',
    unknownFormat: () => 'its tierlist.json was not made for MyOwn-TierMaker.',
    tooRecent: () => 'it comes from a newer version of the app. Reload this page to update, then try again.',
    invalidContent: (where) => `its tierlist.json contains an invalid value (${where}).`,
    missingImage: (name) => `an image is missing (${name}).`,
    invalidImage: (name) => `an image is damaged, too big or of a type the app does not accept (${name}).`,
    tooManyItems: (limit) => `it has too many items (the limit is ${limit}).`,
    tooManyFiles: (limit) => `it contains too many files (the limit is ${limit}).`,
    tooBig: () => 'it is too big (the limit is 1 GB, once unpacked).',
    noMemory: () => 'this device does not have enough memory to draw it.',
    noSpace: () => 'there is not enough space left for this site.',
    unexpected: (name) => `something unexpected happened (${name}).`,
  },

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
  // reasons: a map from each reason to the names of the files. Only the first ones, to fit on a phone.
  imagesSkipped: (reasons) => {
    const lines = Array.from(reasons, ([reason, names]) => {
      const shown = names.slice(0, 5).join(', ') + (names.length > 5 ? ` and ${names.length - 5} more` : '');
      return `Not added: ${shown}. ${reason}`;
    });
    const hiddenCount = [...reasons.values()].slice(4).flat().length;
    return [...lines.slice(0, 4), ...(hiddenCount ? [`Other files not added: ${hiddenCount}`] : [])].join('\n');
  },
  imageErrors: {
    unreadable: (name) => `Your device did not let the browser read this file. If it is stored online, download it first, then try again. (${name})`,
    empty: () => 'The file is empty.',
    tooBig: () => 'The limit is 100 MB per image.',
    heic: () => 'This is a HEIC photo, which most browsers cannot read, even if its name ends with .jpg. Convert it to JPEG first.',
    unknownType: (start) => `This is not a PNG, JPEG, GIF, WebP, AVIF or BMP image. (The file starts with “${start}”)`,
    damaged: () => 'The image is too damaged to be displayed.',
    unexpected: (name) => `Something unexpected happened. (${name})`,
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

  // Deleting
  itemDeleted: (name) => `“${name}” deleted`,
  tierDeleted: (name) => `“${name}” tier deleted. Its items are in Unranked.`,

  // Moving without dragging
  moveTitle: (name) => `Move “${name}” to:`,
  moveLeft: 'Move left',
  moveRight: 'Move right',
  deleteItem: 'Delete',
  cancel: 'Cancel',

  // Messages for screen readers
  itemAdded: (name) => `${name} added to Unranked`,
  itemMoved: (name, zone) => `${name} moved to ${zone}`,
  itemShifted: (name, position, total) => `${name}: position ${position} of ${total}`,
};
