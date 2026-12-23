// The two settings that apply to every image of the list: the shape of the tiles,
// and whether images fill them or show whole.

import { byId } from './dom.mjs';
import { TILE_RATIOS } from './framing.mjs';
import { updateOptions } from './list.mjs';
import { change, getList, onChange } from './store.mjs';

const shapeSelect = byId('tile-shape');
const fitSelect = byId('image-fit');

function showOptions({ tileShape, imageFit }) {
  shapeSelect.value = tileShape;
  fitSelect.value = imageFit;
  // style.css sets the size of the tiles from these.
  document.documentElement.dataset.tileShape = tileShape;
  document.documentElement.style.setProperty('--tile-ratio', TILE_RATIOS[tileShape]);
}

export function initDisplayOptions() {
  shapeSelect.addEventListener('change', () => {
    change((list) => updateOptions(list, { tileShape: shapeSelect.value }));
  });
  fitSelect.addEventListener('change', () => {
    change((list) => updateOptions(list, { imageFit: fitSelect.value }));
  });
  onChange(showOptions);
  showOptions(getList());
}
