// The three ways to add images: the button, dropping files on the page, and pasting.
// Lists exported by the app (.tierlist files) can be dropped or pasted too.

import { byId } from './dom.mjs';
import { IMAGE_TYPES, readImage } from './image-files.mjs';
import { storeImage } from './image-store.mjs';
import { importFiles } from './import-export.mjs';
import { UNRANKED, addItems, newImageItem } from './list.mjs';
import { hideNotice, showNotice } from './notice.mjs';
import { runInOrder } from './queue.mjs';
import { change } from './store.mjs';
import { texts } from './texts.mjs';
import { isListFile } from './tierlist-file.mjs';

const fileInput = byId('image-input');

function addFiles(files, zone = UNRANKED) {
  const listFiles = files.filter(isListFile);
  const imageFiles = files.filter((file) => !isListFile(file));
  if (imageFiles.length) runInOrder(() => addBatch(imageFiles, zone));
  if (listFiles.length) importFiles(listFiles);
}

async function addBatch(files, zone) {
  const items = [];
  const skipped = new Map(); // reason -> names of the files
  for (const [index, file] of files.entries()) {
    if (files.length > 1) showNotice(texts.addingImages(index + 1, files.length), { silent: true });
    try {
      const image = await readImage(file);
      const name = file.name.replace(/(.)\.[^.]+$/, '$1'); // without the extension
      items.push(newImageItem(name, await storeImage(image), image));
    } catch (error) {
      console.warn(file.name, error);
      const explain = texts.imageErrors[error.reason] ?? texts.imageErrors.unexpected;
      const reason = explain(error.detail ?? error.name);
      skipped.set(reason, [...skipped.get(reason) ?? [], file.name]);
    }
  }
  // A single change for the whole batch, so that it can be undone in one go.
  if (items.length) change((list) => addItems(list, items, zone));

  if (skipped.size) showNotice(texts.imagesSkipped(skipped), { isError: true });
  else if (files.length > 1) showNotice(texts.imagesAdded(items.length));
  else hideNotice();
}

const holdsFiles = (event) => event.dataTransfer.types.includes('Files');

// Dropping on a tier adds the images to it; anywhere else, they go to Unranked.
const zoneUnder = (event) => event.target.closest?.('[data-zone]');

function highlight(zoneElement) {
  document.querySelector('.is-file-target')?.classList.remove('is-file-target');
  zoneElement?.classList.add('is-file-target');
}

export function initAddImages() {
  fileInput.accept = IMAGE_TYPES.join(',');
  byId('add-images').addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', () => {
    addFiles([...fileInput.files]);
    fileInput.value = ''; // so that choosing the same file again still counts as a change
  });

  // Without preventDefault(), the browser would leave the app to open the dropped file.
  document.addEventListener('dragover', (event) => {
    if (!holdsFiles(event)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
    highlight(zoneUnder(event) ?? byId('unranked'));
  });
  document.addEventListener('dragleave', (event) => {
    if (!event.relatedTarget) highlight(null); // the pointer left the window
  });
  document.addEventListener('drop', (event) => {
    if (!holdsFiles(event)) return;
    event.preventDefault();
    highlight(null);
    addFiles([...event.dataTransfer.files], zoneUnder(event)?.dataset.zone);
  });

  document.addEventListener('paste', (event) => {
    const files = [...event.clipboardData.files];
    // Copying from a document can give both text and an image of it: in a text field, the text wins.
    const wantsText = event.target.matches?.('input') && event.clipboardData.types.includes('text/plain');
    if (!files.length || wantsText) return;
    event.preventDefault();
    addFiles(files);
  });
}
