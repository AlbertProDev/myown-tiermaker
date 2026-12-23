// Holds the list currently on screen and tells the rest of the app when it changes.
// Every modification goes through change(): this is where saving plugs in, and later undo.

import { createList } from './list.mjs';
import { texts } from './texts.mjs';

let currentList = createList(texts.newListTitle);
const listeners = [];

export function getList() {
  return currentList;
}

// Example: change((list) => moveItem(list, itemId, tierId));
export function change(operation) {
  const nextList = operation(currentList);
  if (nextList !== currentList) update(nextList, { isEdit: true });
}

// Shows a list that comes from the database, so there is nothing to save.
export function replaceList(list) {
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
