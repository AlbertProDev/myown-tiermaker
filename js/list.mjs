// La tier list, sous forme de simples données, et toutes les façons de la modifier.
//
// Forme d'une liste :
//   {
//     tiers:    [{ id, name, color, items: [identifiants] }],
//     unranked: [identifiants],
//     items:    { [identifiant]: { id, type: 'text', text } },
//   }
//
// Règle à respecter : aucune fonction ne modifie la liste reçue, chacune en renvoie une nouvelle.
// Si rien ne change, elle renvoie la liste d'origine. Ce fichier ne touche jamais à la page.

import { DEFAULT_COLORS } from './colors.mjs';

// Identifiant de la zone « Non classées ». Une « zone » est soit un tier, soit celle-ci.
export const UNRANKED = 'unranked';

// crypto.randomUUID() serait plus court, mais n'existe pas sur une adresse http:// du réseau local.
function newId() {
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function newTier(name, color) {
  return { id: newId(), name, color, items: [] };
}

// Applique une fonction au contenu de chaque zone.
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

// --- Lecture ---

export function findTier(list, tierId) {
  return list.tiers.find((tier) => tier.id === tierId);
}

// Renvoie l'identifiant de la zone où se trouve un élément.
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

// Les éléments du tier supprimé retournent dans « Non classées ».
export function removeTier(list, tierId) {
  const tier = findTier(list, tierId);
  if (!tier) return list;
  return {
    ...list,
    tiers: list.tiers.filter((other) => other !== tier),
    unranked: [...list.unranked, ...tier.items],
  };
}

// --- Éléments ---

export function addTextItem(list, text) {
  const item = { id: newId(), type: 'text', text };
  return { ...list, items: { ...list.items, [item.id]: item }, unranked: [...list.unranked, item.id] };
}

// Sans position précisée, l'élément va à la fin de la zone.
export function moveItem(list, itemId, zone, index = Infinity) {
  const without = mapZones(list, (ids) => ids.filter((id) => id !== itemId));
  return mapZones(without, (ids, id) => (id === zone ? insertAt(ids, index, itemId) : ids));
}

export function removeItem(list, itemId) {
  const { [itemId]: removed, ...items } = list.items;
  if (!removed) return list;
  return { ...mapZones(list, (ids) => ids.filter((id) => id !== itemId)), items };
}
