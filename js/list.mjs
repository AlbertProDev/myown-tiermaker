// The tier list as plain data, and every way to change it.
//
// Shape of a list:
//   {
//     id, title,
//     tileShape: 'square', 'portrait' or 'landscape',
//     imageFit:  'fill' or 'whole',
//     tiers:     [{ id, name, color, items: [ids] }],
//     unranked:  [ids],
//     items:     { [id]: item },
//   }
//
// An item is either { id, type: 'text', name }
// or { id, type: 'image', name, imageId, width, height, crop }.
// The image files themselves are in image-store.mjs. The crop, explained in framing.mjs,
// is only there if the image was adjusted by hand.
//
// The rule: no function modifies the list it receives, each one returns a new list.
// If nothing changes, it returns the original list. This file never touches the page.

import { DEFAULT_COLORS } from './colors.mjs';

// Id of the Unranked zone. A "zone" is either a tier or this one.
export const UNRANKED = 'unranked';

// crypto.randomUUID() would be shorter, but does not exist on a local network http:// address.
export function newId() {
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function newTier(name, color) {
  return { id: newId(), name, color, items: [] };
}

// Applies a function to the content of every zone.
function mapZones(list, change) {
  return {
    ...list,
    tiers: list.tiers.map((tier) => ({ ...tier, items: change(tier.items, tier.id) })),
    unranked: change(list.unranked, UNRANKED),
  };
}

function insertAt(array, index, value) {
  return [...array.slice(0, index), value, ...array.slice(index)];
}

export function createList(title) {
  return {
    id: newId(),
    title,
    tileShape: 'square',
    imageFit: 'fill',
    tiers: ['S', 'A', 'B', 'C', 'D'].map((name, index) => newTier(name, DEFAULT_COLORS[index])),
    unranked: [],
    items: {},
  };
}

// Builds a list from its content, for imports. Here, each zone holds whole items instead of ids.
export function buildList({ title, tileShape, imageFit, tiers, unranked }) {
  const empty = {
    ...createList(title),
    tileShape,
    imageFit,
    tiers: tiers.map(({ name, color }) => newTier(name, color)),
  };
  const ranked = tiers.reduce((list, { items }, index) => addItems(list, items, list.tiers[index].id), empty);
  return addItems(ranked, unranked);
}

// The copy refers to the same image files, which are only stored once.
export function copyList(list, title) {
  return { ...list, id: newId(), title };
}

// --- Reading ---

export function findTier(list, tierId) {
  return list.tiers.find((tier) => tier.id === tierId);
}

// Returns the id of the zone an item is in.
export function zoneOf(list, itemId) {
  return list.tiers.find((tier) => tier.items.includes(itemId))?.id ?? UNRANKED;
}

export function itemsIn(list, zone) {
  return zone === UNRANKED ? list.unranked : findTier(list, zone).items;
}

// All images, in the order they appear on the board.
export function imageItems(list) {
  const ids = [...list.tiers.flatMap((tier) => tier.items), ...list.unranked];
  return ids.map((id) => list.items[id]).filter((item) => item.type === 'image');
}

// --- Title and display options ---

export function updateOptions(list, options) {
  return { ...list, ...options };
}

// --- Tiers ---

export function addTier(list, name) {
  const color = DEFAULT_COLORS[list.tiers.length % DEFAULT_COLORS.length];
  return { ...list, tiers: [...list.tiers, newTier(name, color)] };
}

export function updateTier(list, tierId, { name, color }) {
  const tier = findTier(list, tierId);
  if (!tier || (tier.name === name && tier.color === color)) return list;
  return { ...list, tiers: list.tiers.map((other) => (other === tier ? { ...tier, name, color } : other)) };
}

export function moveTier(list, tierId, index) {
  const tier = findTier(list, tierId);
  if (!tier || index < 0 || index >= list.tiers.length || list.tiers[index] === tier) return list;
  return { ...list, tiers: insertAt(list.tiers.filter((other) => other !== tier), index, tier) };
}

// The items of a deleted tier go back to Unranked.
export function removeTier(list, tierId) {
  const tier = findTier(list, tierId);
  if (!tier) return list;
  return {
    ...list,
    tiers: list.tiers.filter((other) => other !== tier),
    unranked: [...list.unranked, ...tier.items],
  };
}

// --- Items ---

export function newTextItem(name) {
  return { id: newId(), type: 'text', name };
}

export function newImageItem(name, imageId, { width, height }) {
  return { id: newId(), type: 'image', name, imageId, width, height };
}

// Adds items to the end of a zone, or to Unranked if that zone no longer exists.
export function addItems(list, newItems, zone = UNRANKED) {
  const target = findTier(list, zone) ? zone : UNRANKED;
  const newIds = newItems.map((item) => item.id);
  return {
    ...mapZones(list, (ids, id) => (id === target ? [...ids, ...newIds] : ids)),
    items: { ...list.items, ...Object.fromEntries(newItems.map((item) => [item.id, item])) },
  };
}

// Without an index, the item goes to the end of the zone.
export function moveItem(list, itemId, zone, index = Infinity) {
  const without = mapZones(list, (ids) => ids.filter((id) => id !== itemId));
  return mapZones(without, (ids, id) => (id === zone ? insertAt(ids, index, itemId) : ids));
}

// Without a crop, the image goes back to the automatic framing.
export function setCrop(list, itemId, crop) {
  if (!list.items[itemId]) return list;
  const { crop: previous, ...item } = list.items[itemId];
  if (!crop && !previous) return list;
  return { ...list, items: { ...list.items, [itemId]: crop ? { ...item, crop } : item } };
}

export function removeItem(list, itemId) {
  const { [itemId]: removed, ...items } = list.items;
  if (!removed) return list;
  return { ...mapZones(list, (ids) => ids.filter((id) => id !== itemId)), items };
}
