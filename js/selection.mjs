// L'alternative au glissement : on choisit un élément (doigt, souris ou clavier), puis sa destination,
// soit dans la barre du bas, soit en touchant directement le tier.

import { announce, byId, create } from './dom.mjs';
import { UNRANKED, findTier, moveItem, removeItem, zoneOf } from './list.mjs';
import { change, getList, onChange } from './store.mjs';
import { texts } from './texts.mjs';

const app = byId('app');
const bar = byId('move-bar');
const targets = byId('move-targets');

let selectedId = null;

const itemElement = (itemId) => app.querySelector(`[data-item-id="${itemId}"]`);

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
  // Au clavier, on arrive ainsi directement sur le choix de la destination.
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
    announce(texts.itemMoved(list.items[itemId].text, zoneName));
  }
  itemElement(itemId).focus({ preventScroll: true });
}

function deleteSelection() {
  const itemId = selectedId;
  const name = getList().items[itemId].text;
  const element = itemElement(itemId);
  const neighbour = element.nextElementSibling ?? element.previousElementSibling;
  clearSelection();
  change((list) => removeItem(list, itemId));
  announce(texts.itemDeleted(name));
  neighbour?.focus({ preventScroll: true });
}

function cancel() {
  const element = itemElement(selectedId);
  clearSelection();
  element?.focus({ preventScroll: true });
}

function updateBar(list) {
  bar.hidden = !hasSelection();
  app.classList.toggle('is-selecting', hasSelection());
  if (!hasSelection()) return;

  itemElement(selectedId).setAttribute('aria-pressed', 'true');
  byId('move-title').textContent = texts.moveTitle(list.items[selectedId].text);

  const currentZone = zoneOf(list, selectedId);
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
  byId('delete-item').addEventListener('click', deleteSelection);
  byId('cancel-move').addEventListener('click', cancel);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && hasSelection()) cancel();
  });
  onChange(updateBar);
}
