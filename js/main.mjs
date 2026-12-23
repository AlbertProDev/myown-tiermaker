// Entry point of the app: connects the buttons on the page to changes in the list.

import { initAddImages } from './add-images.mjs';
import { initAutosave } from './autosave.mjs';
import { initCropDialog } from './crop-dialog.mjs';
import { initDisplayOptions } from './display-options.mjs';
import { announce, byId, fillTexts } from './dom.mjs';
import { initHistory } from './history.mjs';
import { addItems, addTier, newTextItem } from './list.mjs';
import { initImportExport } from './import-export.mjs';
import { openLastList } from './lists.mjs';
import { initListsDialog } from './lists-dialog.mjs';
import { initNotice } from './notice.mjs';
import { initOffline } from './offline.mjs';
import { hasSelection, initSelection, moveSelectionTo, toggleSelection } from './selection.mjs';
import { change, getList, onChange } from './store.mjs';
import { texts } from './texts.mjs';
import { initTheme } from './theme.mjs';
import { initTierDialog, openTierDialog } from './tier-dialog.mjs';
import { initView, render } from './view.mjs';

const app = byId('app');

fillTexts();
initTheme();
initView();
onChange(render);
initSelection();
initTierDialog();
initCropDialog();
initDisplayOptions();
initNotice();
initHistory();
initAutosave();
initListsDialog();
initAddImages();
initImportExport();
render(getList());

byId('add-tier').addEventListener('click', () => {
  change((list) => addTier(list, texts.newTierName));
  openTierDialog(getList().tiers.at(-1).id, { rename: true });
});

byId('add-text').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = byId('new-text');
  const name = input.value.trim();
  if (name) {
    change((list) => addItems(list, [newTextItem(name)]));
    announce(texts.itemAdded(name));
  }
  input.value = '';
  input.focus();
});

// A single listener for all tiers and items, including those added later.
app.addEventListener('click', ({ target }) => {
  const item = target.closest('.item');
  const settings = target.closest('.tier-settings');
  const zone = target.closest('[data-zone]');
  if (item) toggleSelection(item.dataset.itemId);
  else if (settings) openTierDialog(settings.closest('.tier').dataset.tierId);
  else if (zone && hasSelection()) moveSelectionTo(zone.dataset.zone);
});

await openLastList();

// Everything worked: replace the help message with the app.
byId('startup-help').remove();
app.hidden = false;
initOffline();
