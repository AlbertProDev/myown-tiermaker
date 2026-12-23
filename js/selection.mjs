// The alternative to dragging: pick an item (touch, mouse or keyboard), then its destination,
// either in the bottom bar or by tapping the tier itself.

import { openCropDialog } from './crop-dialog.mjs';
import { announce, byId, create, enablePair, itemElement } from './dom.mjs';
import { UNRANKED, findTier, itemsIn, moveItem, removeItem, zoneOf } from './list.mjs';
import { showNotice } from './notice.mjs';
import { change, getList, onChange } from './store.mjs';
import { texts } from './texts.mjs';

const app = byId('app');
const bar = byId('move-bar');
const targets = byId('move-targets');
const leftButton = byId('move-left');
const rightButton = byId('move-right');

let selectedId = null;

export function hasSelection() {
  return selectedId !== null;
}

export function toggleSelection(itemId) {
  if (selectedId === itemId) {
    clearSelection();
    return;
  }
  clearSelection();
  selectedId = itemId;
  updateBar(getList());
  // Takes keyboard users straight to the choice of destination.
  targets.querySelector('button:enabled')?.focus({ preventScroll: true });
}

export function clearSelection() {
  if (!hasSelection()) return;
  itemElement(selectedId)?.setAttribute('aria-pressed', 'false');
  selectedId = null;
  updateBar(getList());
}

export function moveSelectionTo(zone) {
  const list = getList();
  const itemId = selectedId;
  const zoneName = zone === UNRANKED ? texts.unranked : findTier(list, zone).name;
  clearSelection();
  if (zoneOf(list, itemId) !== zone) {
    change((current) => moveItem(current, itemId, zone));
    announce(texts.itemMoved(list.items[itemId].name, zoneName));
  }
  itemElement(itemId).focus({ preventScroll: true });
}

// Moves the item within its zone. It stays selected, to be moved further.
function shiftSelection(offset) {
  const list = getList();
  const zone = zoneOf(list, selectedId);
  const items = itemsIn(list, zone);
  const index = items.indexOf(selectedId) + offset;
  change((current) => moveItem(current, selectedId, zone, index));
  announce(texts.itemShifted(list.items[selectedId].name, index + 1, items.length));
}

function deleteSelection() {
  const itemId = selectedId;
  const name = getList().items[itemId].name;
  const element = itemElement(itemId);
  const neighbour = element.nextElementSibling ?? element.previousElementSibling;
  clearSelection();
  change((list) => removeItem(list, itemId));
  showNotice(texts.itemDeleted(name), { canUndo: true });
  (neighbour ?? byId('undo')).focus({ preventScroll: true });
}

function adjustSelection() {
  const itemId = selectedId;
  clearSelection();
  openCropDialog(itemId);
}

export function cancelSelection() {
  if (!hasSelection()) return;
  const element = itemElement(selectedId);
  clearSelection();
  element?.focus({ preventScroll: true });
}

function updateBar(list) {
  if (!list.items[selectedId]) selectedId = null; // deleted from another tab, or by undoing
  bar.hidden = !hasSelection();
  app.classList.toggle('is-selecting', hasSelection());
  if (!hasSelection()) return;

  itemElement(selectedId).setAttribute('aria-pressed', 'true');
  const item = list.items[selectedId];
  byId('move-title').textContent = texts.moveTitle(item.name);
  byId('adjust-item').hidden = item.type !== 'image';

  const currentZone = zoneOf(list, selectedId);
  const siblings = itemsIn(list, currentZone);
  const index = siblings.indexOf(selectedId);
  enablePair(leftButton, index > 0, rightButton, index < siblings.length - 1);

  const zones = [...list.tiers, { id: UNRANKED, name: texts.unranked }];
  targets.replaceChildren(...zones.map((zone) => {
    const button = create('button', {
      type: 'button',
      className: 'button move-target',
      textContent: zone.name,
      disabled: zone.id === currentZone,
      dataset: { zone: zone.id },
    });
    if (zone.color) button.style.setProperty('--tier-color', zone.color);
    return button;
  }));
}

export function initSelection() {
  byId('adjust-item').addEventListener('click', adjustSelection);
  byId('delete-item').addEventListener('click', deleteSelection);
  byId('cancel-move').addEventListener('click', cancelSelection);
  leftButton.addEventListener('click', () => shiftSelection(-1));
  rightButton.addEventListener('click', () => shiftSelection(1));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') cancelSelection();
  });
  onChange(updateBar);
}
