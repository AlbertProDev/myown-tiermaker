// The title of the current list, and the "My lists" window.

import { saveNow } from './autosave.mjs';
import { askConfirmation } from './confirm-dialog.mjs';
import { announce, byId, closeOnOutsideClick, create } from './dom.mjs';
import { updateOptions } from './list.mjs';
import { allLists, createAndOpenList, deleteList, duplicateList, openList } from './lists.mjs';
import { showNotice } from './notice.mjs';
import { change, endGroup, getList, onChange } from './store.mjs';
import { onOtherTabChange } from './tabs.mjs';
import { texts } from './texts.mjs';

const titleInput = byId('list-title');
const dialog = byId('lists-dialog');
const rows = byId('lists');

const displayTitle = (list) => list.title.trim() || texts.untitled;

// Runs an action of the window, then shows its result. Failures are reported, never ignored.
async function run(action) {
  try {
    await action();
    if (dialog.open) await refresh();
  } catch (error) {
    console.error(error);
    dialog.close(); // the message would be hidden behind the window
    showNotice(texts.listActionFailed(error?.name), { isError: true });
  }
}

async function refresh() {
  const lists = await allLists();
  const isProtected = await navigator.storage?.persisted?.() ?? false;
  rows.replaceChildren(...lists.map(createRow));
  byId('storage-note').textContent = isProtected ? texts.storageProtected : texts.storageNotProtected;
  // The button that was just used is gone: keep the keyboard inside the window.
  if (!dialog.contains(document.activeElement)) dialog.focus();
}

function createRow(list) {
  const title = displayTitle(list);
  const isCurrent = list.id === getList().id;

  const openButton = create('button', { type: 'button', className: 'button list-open' },
    create('span', { className: 'list-name', textContent: title }),
    create('span', { className: 'hint', textContent: texts.listDetails(Object.keys(list.items).length, new Date(list.updatedAt)) }));
  if (isCurrent) openButton.setAttribute('aria-current', 'true');
  openButton.addEventListener('click', () => {
    dialog.close();
    if (!isCurrent) run(() => openList(list.id));
  });

  const duplicateButton = create('button', { type: 'button', className: 'button', textContent: texts.duplicate });
  duplicateButton.setAttribute('aria-label', texts.duplicateNamed(title));
  duplicateButton.addEventListener('click', () => run(async () => {
    await duplicateList(list.id);
    announce(texts.listDuplicated(title));
  }));

  const deleteButton = create('button', { type: 'button', className: 'button button-danger', textContent: texts.deleteItem });
  deleteButton.setAttribute('aria-label', texts.deleteNamed(title));
  deleteButton.addEventListener('click', () => run(async () => {
    if (!await askConfirmation(texts.confirmDeleteList(title), texts.deleteList)) return;
    await deleteList(list.id);
    announce(texts.listDeleted(title));
  }));

  return create('li', { className: 'list-row' }, openButton, duplicateButton, deleteButton);
}

async function openDialog() {
  rows.replaceChildren();
  dialog.showModal();
  dialog.focus();
  // Wait for the latest changes, so that they show in the window. If saving failed, that is already reported.
  await run(() => saveNow().catch(() => {}));
}

function showTitle({ title }) {
  if (titleInput.value !== title) titleInput.value = title;
}

export function initListsDialog() {
  titleInput.addEventListener('input', () => {
    change((list) => updateOptions(list, { title: titleInput.value }), { group: 'title' });
  });
  titleInput.addEventListener('blur', endGroup);
  titleInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') titleInput.blur();
  });
  onChange(showTitle);
  showTitle(getList());

  byId('open-lists').addEventListener('click', openDialog);
  byId('new-list').addEventListener('click', async () => {
    dialog.close();
    await run(createAndOpenList);
    titleInput.select();
  });
  closeOnOutsideClick(dialog);
  onOtherTabChange(() => {
    if (dialog.open) refresh();
  });
}
