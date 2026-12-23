// Garde la liste affichée en ce moment et prévient le reste de l'application quand elle change.
// Toute modification passe par change() : c'est ici que se brancheront la sauvegarde et l'annulation.

import { createList } from './list.mjs';

let currentList = createList();
const listeners = [];

export function getList() {
  return currentList;
}

// Exemple : change((list) => moveItem(list, itemId, tierId));
export function change(operation) {
  const nextList = operation(currentList);
  if (nextList === currentList) return;
  currentList = nextList;
  for (const listener of listeners) listener(currentList);
}

export function onChange(listener) {
  listeners.push(listener);
}
