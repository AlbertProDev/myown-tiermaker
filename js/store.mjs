// Holds the list currently on screen and tells the rest of the app when it changes.
// Every modification goes through change(): this is where saving and undo plug in.
//
// Undo keeps the previous versions of the list. That is cheap: a list is never modified (see list.mjs),
// so two versions share everything that did not change, and images are only referred to by id.

import { createList } from './list.mjs';
import { texts } from './texts.mjs';

const MAX_STEPS = 100;

let currentList = createList(texts.newListTitle);
let previousLists = []; // the latest last
let nextLists = []; // what was undone, the next one to redo last
let currentGroup = null;
const listeners = [];

export function getList() {
  return currentList;
}

// Example: change((list) => moveItem(list, itemId, tierId));
// Consecutive changes with the same group, such as the letters of a title, are undone together.
export function change(operation, { group = null } = {}) {
  const nextList = operation(currentList);
  if (nextList === currentList) return;
  if (group === null || group !== currentGroup) {
    previousLists = [...previousLists, currentList].slice(-MAX_STEPS);
  }
  currentGroup = group;
  nextLists = [];
  update(nextList, { isEdit: true });
}

// The next change will be undone separately, even if it belongs to the same group.
export function endGroup() {
  currentGroup = null;
}

// Both return false if there was nothing to do.
export function undo() {
  return step(previousLists, nextLists);
}

export function redo() {
  return step(nextLists, previousLists);
}

function step(from, to) {
  if (!from.length) return false;
  to.push(currentList);
  endGroup();
  update(from.pop(), { isEdit: true });
  return true;
}

export function countSteps() {
  return { undoable: previousLists.length, redoable: nextLists.length };
}

// Shows a list that comes from the database, so there is nothing to save, nor to undo.
export function replaceList(list) {
  previousLists = [];
  nextLists = [];
  endGroup();
  update(list, { isEdit: false });
}

function update(list, details) {
  currentList = list;
  for (const listener of listeners) listener(currentList, details);
}

// Calls listener(list, { isEdit }) after every change.
export function onChange(listener) {
  listeners.push(listener);
}
