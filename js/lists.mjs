// Opens, creates, duplicates and deletes lists.

import { discardChanges, hasUnsavedChanges, reportLoadError, saveNow } from './autosave.mjs';
import { getImage, useImages } from './image-store.mjs';
import { copyList, createList } from './list.mjs';
import { runInOrder } from './queue.mjs';
import { clearSelection } from './selection.mjs';
import * as storage from './storage.mjs';
import { getList, replaceList } from './store.mjs';
import { onOtherTabChange, tellOtherTabs } from './tabs.mjs';
import { texts } from './texts.mjs';

// All lists, the one changed last first.
export async function allLists() {
  const lists = await storage.loadAllLists();
  return lists.sort((a, b) => b.updatedAt - a.updatedAt);
}

// Called once, when the app starts.
export async function openLastList() {
  try {
    const lists = await allLists();
    const lastId = await storage.loadSetting('currentListId');
    const last = lists.find((list) => list.id === lastId) ?? lists[0];
    if (last) show(await storage.loadList(last.id));
    else await saveAndShow(getList());
    await storage.deleteUnusedImages();
  } catch (error) {
    // The app still works, but only in memory. The error stays on screen.
    reportLoadError(error);
  }
  onOtherTabChange((listId) => runInOrder(() => followOtherTab(listId)).catch(console.error));
}

export function openList(id) {
  return runInOrder(async () => {
    await saveNow(); // never leave a list that could not be saved
    const saved = await storage.loadList(id);
    if (saved) await showAndRemember(saved);
  });
}

export function createAndOpenList() {
  return runInOrder(async () => {
    await saveNow();
    await saveAndShow(createList(texts.newListTitle));
  });
}

export function duplicateList(id) {
  return runInOrder(async () => {
    await saveNow();
    const { list } = await storage.loadList(id);
    await storage.saveList(copyList(list, texts.copyTitle(list.title)), getImage);
  });
}

// Adds a list that comes from a file, and opens it. An import never touches the existing lists.
// read() must check the whole file before returning { list, images }: if it fails, nothing has changed.
export function importList(read) {
  return runInOrder(async () => {
    const { list, images } = await read();
    await saveNow();
    await storage.saveList(list, (imageId) => images.find((image) => image.id === imageId));
    await showAndRemember(await storage.loadList(list.id));
    return list;
  });
}

export function deleteList(id) {
  return runInOrder(async () => {
    const isCurrent = id === getList().id;
    if (isCurrent) await discardChanges();
    else await saveNow();
    await storage.deleteList(id);
    if (isCurrent) await showAnotherList();
    tellOtherTabs(id);
  });
}

async function showAnotherList() {
  const [next] = await allLists();
  if (next) await showAndRemember(await storage.loadList(next.id));
  else await saveAndShow(createList(texts.newListTitle));
}

async function saveAndShow(list) {
  await storage.saveList(list, getImage);
  await showAndRemember({ list, images: [] });
}

async function showAndRemember(saved) {
  show(saved);
  await storage.saveSetting('currentListId', saved.list.id);
}

function show({ list, images }) {
  clearSelection();
  useImages(images);
  replaceList(list);
}

// Another tab saved or deleted a list. If it is the one on screen, show the new version.
async function followOtherTab(listId) {
  if (listId !== getList().id || hasUnsavedChanges()) return;
  const saved = await storage.loadList(listId);
  if (saved) show(saved);
  else await showAnotherList();
}
