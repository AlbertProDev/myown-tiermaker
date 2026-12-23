// Holds the list currently on screen and tells the rest of the app when it changes.
// Every modification goes through change(): saving and undo will plug in here.

import { createList } from './list.mjs';

let currentList = createList();
const listeners = [];

export function getList() {
  return currentList;
}

// Example: change((list) => moveItem(list, itemId, tierId));
export function change(operation) {
  const nextList = operation(currentList);
  if (nextList === currentList) return;
  currentList = nextList;
  for (const listener of listeners) listener(currentList);
}

export function onChange(listener) {
  listeners.push(listener);
}
