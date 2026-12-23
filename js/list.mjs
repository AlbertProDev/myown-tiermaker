// The tier list as plain data, and every way to change it.
//
// Shape of a list:
//   {
//     tiers:    [{ id, name, color, items: [ids] }],
//     unranked: [ids],
//     items:    { [id]: { id, type: 'text', name } or { id, type: 'image', name, imageId } },
//   }
//
// The image files themselves are in image-store.mjs.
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

export function createList() {
  return {
    tiers: ['S', 'A', 'B', 'C', 'D'].map((name, index) => newTier(name, DEFAULT_COLORS[index])),
    unranked: [],
    items: {},
  };
}

// --- Reading ---

export function findTier(list, tierId) {
  return list.tiers.find((tier) => tier.id === tierId);
}

// Returns the id of the zone an item is in.
export function zoneOf(list, itemId) {
  return list.tiers.find((tier) => tier.items.includes(itemId))?.id ?? UNRANKED;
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

export function newImageItem(imageId, name) {
  return { id: newId(), type: 'image', name, imageId };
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

export function removeItem(list, itemId) {
  const { [itemId]: removed, ...items } = list.items;
  if (!removed) return list;
  return { ...mapZones(list, (ids) => ids.filter((id) => id !== itemId)), items };
}
