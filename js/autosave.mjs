// Saves the list after every change, and shows whether it worked.

import { byId } from './dom.mjs';
import { getImage } from './image-store.mjs';
import { showNotice } from './notice.mjs';
import { isBusy } from './queue.mjs';
import { saveList } from './storage.mjs';
import { onChange } from './store.mjs';
import { tellOtherTabs } from './tabs.mjs';
import { texts } from './texts.mjs';

const status = byId('save-status');
const retryButton = byId('retry-save');

let unsavedList = null; // the latest version, until it is safely in the database
let currentSave = null; // the promise of the save in progress
let slowTimer;

// Resolves once everything is saved. Rejects if saving fails: the list is then only on screen.
export function saveNow() {
  if (unsavedList) currentSave ??= saveLatest();
  return currentSave ?? Promise.resolve();
}

// Gives up on the changes that are not saved yet, because their list is about to be deleted.
export async function discardChanges() {
  unsavedList = null;
  await currentSave?.catch(() => {});
}

export function hasUnsavedChanges() {
  return unsavedList !== null;
}

async function saveLatest() {
  // Usually done before anyone could read "Saving…": only show it when it takes a while.
  slowTimer = setTimeout(() => showStatus(texts.saving), 400);
  try {
    while (unsavedList) {
      const list = unsavedList;
      await saveList(list, getImage);
      tellOtherTabs(list.id);
      if (unsavedList === list) unsavedList = null; // otherwise it changed in the meantime: save again
    }
    showStatus(texts.saved);
  } catch (error) {
    reportSaveError(error);
    throw error;
  } finally {
    clearTimeout(slowTimer);
    currentSave = null;
  }
}

function showStatus(message, { isError = false } = {}) {
  clearTimeout(slowTimer);
  status.textContent = message;
  status.classList.toggle('is-error', isError);
  retryButton.hidden = !isError || !unsavedList;
}

// The saved lists could not be read when the app started.
export function reportLoadError(error) {
  console.error(error);
  showStatus(texts.notSaved, { isError: true });
  showNotice(texts.loadFailed(error?.name), { isError: true });
}

function reportSaveError(error) {
  console.error(error);
  const isFull = error?.name === 'QuotaExceededError';
  showStatus(texts.notSaved, { isError: true });
  showNotice(isFull ? texts.storageFull : texts.storageFailed(error?.name), { isError: true });
}

export function initAutosave() {
  let askedToPersist = false;

  onChange((list, { isEdit }) => {
    if (!isEdit) {
      showStatus(texts.saved);
      return;
    }
    unsavedList = list;
    saveNow().then(() => {
      if (askedToPersist) return;
      askedToPersist = true;
      // Asks the browser not to delete the lists when the device runs out of space.
      navigator.storage?.persist?.();
    }, () => {}); // already reported
  });

  retryButton.addEventListener('click', () => saveNow().catch(() => {}));

  // Warns before closing the tab while something is not saved yet.
  window.addEventListener('beforeunload', (event) => {
    if (hasUnsavedChanges() || isBusy()) event.preventDefault();
  });
}
