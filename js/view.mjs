// Displays the list: on every change, render() brings the page in line with the data.
// Existing HTML elements are reused, to avoid redrawing everything each time.

import { readableTextColor } from './colors.mjs';
import { byId, create, syncChildren } from './dom.mjs';
import { makeItemsSortable, makeTiersSortable } from './drag.mjs';
import { thumbnailUrl } from './image-store.mjs';
import { texts } from './texts.mjs';

const tiersElement = byId('tiers');
const unrankedElement = byId('unranked');

const tierViews = new Map(); // tier id -> its HTML elements
const itemElements = new Map(); // item id -> its button

export function initView() {
  makeTiersSortable(tiersElement);
  makeItemsSortable(unrankedElement);
}

export function render(list) {
  const focused = document.activeElement;

  syncChildren(tiersElement, list.tiers.map((tier) => renderTier(tier, list)));
  syncChildren(unrankedElement, list.unranked.map((id) => renderItem(list.items[id])));
  byId('empty-hint').hidden = Object.keys(list.items).length > 0;
  forgetRemoved(list);

  // Moving an element within the page makes it lose focus, so we give it back.
  if (focused !== document.activeElement && focused.isConnected) focused.focus({ preventScroll: true });
}

function renderTier(tier, list) {
  if (!tierViews.has(tier.id)) tierViews.set(tier.id, createTierView(tier.id));
  const { root, name, zone, settings } = tierViews.get(tier.id);

  root.setAttribute('aria-label', texts.tierLabel(tier.name));
  root.style.setProperty('--tier-color', tier.color);
  root.style.setProperty('--tier-text', readableTextColor(tier.color));
  name.textContent = tier.name;
  name.classList.toggle('is-long', tier.name.length > 3);
  settings.setAttribute('aria-label', texts.tierSettings(tier.name));
  syncChildren(zone, tier.items.map((id) => renderItem(list.items[id])));
  return root;
}

function createTierView(tierId) {
  const name = create('span', { className: 'tier-name' });
  const label = create('div', { className: 'tier-label', dataset: { zone: tierId } }, name);
  const zone = create('div', { className: 'items', dataset: { zone: tierId } });
  const settings = create('button', { type: 'button', className: 'tier-settings', textContent: '⋯' });
  const root = create('section', { className: 'tier', dataset: { tierId } }, label, zone, settings);
  return { root, name, zone, settings, sortable: makeItemsSortable(zone) };
}

function renderItem(item) {
  if (!itemElements.has(item.id)) {
    const element = create('button', {
      type: 'button',
      className: 'item',
      title: item.name,
      dataset: { itemId: item.id },
    }, renderContent(item));
    element.setAttribute('aria-pressed', 'false');
    itemElements.set(item.id, element);
  }
  return itemElements.get(item.id);
}

function renderContent(item) {
  if (item.type === 'image') {
    return create('img', { className: 'item-image', src: thumbnailUrl(item.imageId), alt: item.name, draggable: false });
  }
  return create('span', { className: 'item-text', textContent: item.name });
}

function forgetRemoved(list) {
  const tierIds = new Set(list.tiers.map((tier) => tier.id));
  for (const [id, { sortable }] of tierViews) {
    if (tierIds.has(id)) continue;
    sortable.destroy();
    tierViews.delete(id);
  }
  for (const id of itemElements.keys()) {
    if (!list.items[id]) itemElements.delete(id);
  }
}
