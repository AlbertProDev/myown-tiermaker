// Drag and drop, using the SortableJS library.
//
// SortableJS moves elements around the page during the gesture. On drop, we read the new position
// and change the list, then view.mjs brings the page back in line with it.

import Sortable from '../vendor/sortablejs/sortable.esm.mjs';
import { moveItem, moveTier } from './list.mjs';
import { clearSelection } from './selection.mjs';
import { change } from './store.mjs';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const commonOptions = {
  animation: reducedMotion ? 0 : 150,
  // Same mechanism for mouse and touch, instead of the browser's native drag and drop.
  forceFallback: true,
  fallbackOnBody: true,
  fallbackTolerance: 4,
  // Touch needs a long press, so that a quick swipe still scrolls the page.
  delay: 250,
  delayOnTouchOnly: true,
  touchStartThreshold: 8,
  // Automatic scrolling near the edges of the screen.
  scrollSensitivity: 90,
  scrollSpeed: 14,
  ghostClass: 'drag-placeholder',
  fallbackClass: 'drag-floating',
  onStart: clearSelection,
};

// With a mouse, the browser sends a click right after the drop. We ignore it,
// otherwise the item that was just dropped would immediately be selected.
let dragEndedAt = -Infinity;
document.addEventListener('click', (event) => {
  if (event.timeStamp - dragEndedAt < 50) event.stopPropagation();
}, true);

export function isDragging() {
  return Boolean(Sortable.active);
}

function finishDrag() {
  dragEndedAt = performance.now();
  // After a drop outside any zone, SortableJS ignores the next click. With touch, no click follows
  // the drop, so it would ignore the user's next tap instead. This click uses up that rule.
  document.dispatchEvent(new MouseEvent('click'));
}

// Makes the items of a zone draggable, including to other zones.
export function makeItemsSortable(zoneElement) {
  return Sortable.create(zoneElement, {
    ...commonOptions,
    group: 'items',
    draggable: '.item',
    onEnd({ item, from, to, oldDraggableIndex, newDraggableIndex }) {
      if (from !== to || oldDraggableIndex !== newDraggableIndex) {
        change((list) => moveItem(list, item.dataset.itemId, to.dataset.zone, newDraggableIndex));
      }
      finishDrag();
    },
  });
}

// Lets tiers be reordered by dragging their label.
export function makeTiersSortable(tiersElement) {
  return Sortable.create(tiersElement, {
    ...commonOptions,
    group: 'tiers',
    draggable: '.tier',
    handle: '.tier-label',
    onEnd({ item, newDraggableIndex }) {
      change((list) => moveTier(list, item.dataset.tierId, newDraggableIndex));
      finishDrag();
    },
  });
}
