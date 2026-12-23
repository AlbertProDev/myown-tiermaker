// The Undo and Redo buttons, and their keyboard shortcuts. The steps themselves are in store.mjs.

import { announce, byId, enablePair } from './dom.mjs';
import { isDragging } from './drag.mjs';
import { hideNotice } from './notice.mjs';
import { cancelSelection } from './selection.mjs';
import { countSteps, onChange, redo, undo } from './store.mjs';
import { texts } from './texts.mjs';

const undoButton = byId('undo');
const redoButton = byId('redo');
const noticeButton = byId('undo-notice');

function updateButtons() {
  const { undoable, redoable } = countSteps();
  enablePair(undoButton, undoable > 0, redoButton, redoable > 0);
  // The message offered to undo the previous change, not this one.
  if (!noticeButton.hidden) hideNotice();
}

function goBack() {
  cancelSelection();
  if (undo()) announce(texts.undone(countSteps().undoable));
}

function goForward() {
  cancelSelection();
  if (redo()) announce(texts.redone(countSteps().redoable));
}

function listenToKeyboard(event) {
  const key = event.key.toLowerCase();
  const isUndo = (event.ctrlKey || event.metaKey) && key === 'z' && !event.shiftKey;
  const isRedo = ((event.ctrlKey || event.metaKey) && key === 'z' && event.shiftKey) || (event.ctrlKey && key === 'y');
  if ((!isUndo && !isRedo) || event.altKey) return;
  // In a text field, the browser itself undoes what was typed.
  const isTyping = event.target.matches('input[type="text"]') && event.target.value !== '';
  if (isTyping || isDragging() || document.querySelector('dialog[open]')) return;
  event.preventDefault();
  if (isUndo) goBack();
  else goForward();
}

export function initHistory() {
  undoButton.addEventListener('click', goBack);
  redoButton.addEventListener('click', goForward);
  noticeButton.addEventListener('click', goBack);
  document.addEventListener('keydown', listenToKeyboard);
  onChange(updateButtons);
  updateButtons();
}
