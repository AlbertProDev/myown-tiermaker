// Asks for confirmation before something that cannot be undone.

import { byId } from './dom.mjs';

const dialog = byId('confirm-dialog');

// Resolves to true or false. Closing the window any other way means no.
export function askConfirmation(message, actionName) {
  byId('confirm-message').textContent = message;
  byId('confirm-action').textContent = actionName;
  dialog.returnValue = '';
  dialog.showModal();
  return new Promise((resolve) => {
    dialog.addEventListener('close', () => resolve(dialog.returnValue === 'confirm'), { once: true });
  });
}
