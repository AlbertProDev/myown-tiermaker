// Glisser-déposer, avec la bibliothèque SortableJS.
//
// SortableJS déplace les éléments dans la page pendant le geste. Au moment du dépôt, on lit la nouvelle
// position, on modifie la liste, puis view.mjs remet la page en accord avec elle.

import Sortable from '../vendor/sortablejs/sortable.esm.mjs';
import { moveItem, moveTier } from './list.mjs';
import { clearSelection } from './selection.mjs';
import { change } from './store.mjs';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const commonOptions = {
  animation: reducedMotion ? 0 : 150,
  // Même mécanisme à la souris et au doigt, au lieu du glisser-déposer natif du navigateur.
  forceFallback: true,
  fallbackOnBody: true,
  fallbackTolerance: 4,
  // Au doigt, il faut un appui prolongé : un geste rapide continue de faire défiler la page.
  delay: 250,
  delayOnTouchOnly: true,
  touchStartThreshold: 8,
  // Défilement automatique près des bords de l'écran.
  scrollSensitivity: 90,
  scrollSpeed: 14,
  ghostClass: 'drag-placeholder',
  fallbackClass: 'drag-floating',
  onStart: clearSelection,
};

// À la souris, le navigateur envoie un clic juste après le dépôt. On l'ignore,
// sinon l'élément qu'on vient de déposer serait aussitôt sélectionné.
let dragEndedAt = -Infinity;
document.addEventListener('click', (event) => {
  if (event.timeStamp - dragEndedAt < 50) event.stopPropagation();
}, true);

// Rend les éléments d'une zone déplaçables, y compris vers les autres zones.
export function makeItemsSortable(zoneElement) {
  return Sortable.create(zoneElement, {
    ...commonOptions,
    group: 'items',
    draggable: '.item',
    onEnd({ item, from, to, oldDraggableIndex, newDraggableIndex }) {
      if (from !== to || oldDraggableIndex !== newDraggableIndex) {
        change((list) => moveItem(list, item.dataset.itemId, to.dataset.zone, newDraggableIndex));
      }
      dragEndedAt = performance.now();
    },
  });
}

// Permet de réordonner les tiers en les tenant par leur étiquette.
export function makeTiersSortable(tiersElement) {
  return Sortable.create(tiersElement, {
    ...commonOptions,
    group: 'tiers',
    draggable: '.tier',
    handle: '.tier-label',
    onEnd({ item, newDraggableIndex }) {
      change((list) => moveTier(list, item.dataset.tierId, newDraggableIndex));
      dragEndedAt = performance.now();
    },
  });
}
