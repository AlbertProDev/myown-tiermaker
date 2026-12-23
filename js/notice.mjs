// The message shown at the bottom of the screen: progress, result or error.

import { announce, byId } from './dom.mjs';

const notice = byId('notice');
let hideTimer;

// Errors stay until they are closed. Silent messages are not read aloud by screen readers.
export function showNotice(message, { isError = false, silent = false } = {}) {
  clearTimeout(hideTimer);
  byId('notice-text').textContent = message;
  notice.classList.toggle('is-error', isError);
  notice.hidden = false;
  if (!silent) announce(message);
  if (!silent && !isError) hideTimer = setTimeout(hideNotice, 4000);
}

export function hideNotice() {
  clearTimeout(hideTimer);
  notice.hidden = true;
}

export function initNotice() {
  byId('close-notice').addEventListener('click', hideNotice);
}
