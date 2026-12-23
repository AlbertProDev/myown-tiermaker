// Tier settings dialog: name, color, position, deletion.

import { byId, closeOnOutsideClick, enablePair } from './dom.mjs';
import { findTier, moveTier, removeTier, updateTier } from './list.mjs';
import { showNotice } from './notice.mjs';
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
  // Only focus the name field when it helps: on mobile, doing so opens the keyboard.
  if (rename) nameInput.select();
  else dialog.focus();
}

// An empty name is ignored: the tier keeps its previous one.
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
  enablePair(upButton, tierIndex() > 0, downButton, tierIndex() < getList().tiers.length - 1);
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
    dialog.close();
    showNotice(texts.tierDeleted(name), { canUndo: true });
    byId('undo').focus({ preventScroll: true }); // the button that opened the dialog is gone
  });
  closeOnOutsideClick(dialog);
}
