// Point de départ de l'application : relie les boutons de la page aux modifications de la liste.

import { announce, byId, fillTexts } from './dom.mjs';
import { addTextItem, addTier } from './list.mjs';
import { hasSelection, initSelection, moveSelectionTo, toggleSelection } from './selection.mjs';
import { change, getList, onChange } from './store.mjs';
import { texts } from './texts.mjs';
import { initTierDialog, openTierDialog } from './tier-dialog.mjs';
import { initView, render } from './view.mjs';

const app = byId('app');

fillTexts();
initView();
onChange(render);
initSelection();
initTierDialog();
render(getList());

byId('add-tier').addEventListener('click', () => {
  change((list) => addTier(list, texts.newTierName));
  openTierDialog(getList().tiers.at(-1).id, { rename: true });
});

byId('add-text').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = byId('new-text');
  const text = input.value.trim();
  if (text) {
    change((list) => addTextItem(list, text));
    announce(texts.itemAdded(text));
  }
  input.value = '';
  input.focus();
});

// Un seul écouteur pour tous les tiers et tous les éléments, même ceux ajoutés plus tard.
app.addEventListener('click', ({ target }) => {
  const item = target.closest('.item');
  const settings = target.closest('.tier-settings');
  const zone = target.closest('[data-zone]');
  if (item) toggleSelection(item.dataset.itemId);
  else if (settings) openTierDialog(settings.closest('.tier').dataset.tierId);
  else if (zone && hasSelection()) moveSelectionTo(zone.dataset.zone);
});

// Tout a fonctionné : on remplace le message d'aide par l'application.
byId('startup-help').remove();
app.hidden = false;
