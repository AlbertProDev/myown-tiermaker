// Fenêtre de réglages d'un tier : nom, couleur, position, suppression.

import { announce, byId } from './dom.mjs';
import { findTier, moveTier, removeTier, updateTier } from './list.mjs';
import { change, getList } from './store.mjs';
import { texts } from './texts.mjs';

const dialog = byId('tier-dialog');
const nameInput = byId('tier-name');
const colorInput = byId('tier-color');
const upButton = byId('tier-up');
const downButton = byId('tier-down');

let tierId = null;

const tierIndex = () => getList().tiers.findIndex((tier) => tier.id === tierId);

export function openTierDialog(id, { rename = false } = {}) {
  tierId = id;
  const tier = findTier(getList(), id);
  nameInput.value = tier.name;
  colorInput.value = tier.color;
  updateMoveButtons();
  dialog.showModal();
  // On ne place le curseur dans le nom que si c'est utile : sur mobile, cela ouvre le clavier.
  if (rename) nameInput.select();
  else dialog.focus();
}

// Un nom vide est ignoré : le tier garde le précédent.
function save() {
  change((list) => {
    const name = nameInput.value.trim() || findTier(list, tierId)?.name;
    return updateTier(list, tierId, { name, color: colorInput.value });
  });
}

function move(offset) {
  save();
  change((list) => moveTier(list, tierId, tierIndex() + offset));
  updateMoveButtons();
}

function updateMoveButtons() {
  upButton.disabled = tierIndex() === 0;
  downButton.disabled = tierIndex() === getList().tiers.length - 1;
}

export function initTierDialog() {
  nameInput.addEventListener('change', save);
  colorInput.addEventListener('change', save);
  dialog.addEventListener('close', save);
  upButton.addEventListener('click', () => move(-1));
  downButton.addEventListener('click', () => move(1));
  byId('tier-delete').addEventListener('click', () => {
    const { name } = findTier(getList(), tierId);
    change((list) => removeTier(list, tierId));
    announce(texts.tierDeleted(name));
    dialog.close();
  });
  // Un clic à côté de la fenêtre la ferme.
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}
