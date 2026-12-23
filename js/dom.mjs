// Small helpers to work with the page.

import { texts } from './texts.mjs';

export const byId = (id) => document.getElementById(id);

export const itemElement = (itemId) => document.querySelector(`#app [data-item-id="${itemId}"]`);

// Creates an HTML element. Text goes through textContent, so it is never parsed as HTML.
// Example: create('button', { type: 'button', textContent: 'Add', dataset: { zone: 'abc' } })
export function create(tag, { dataset, ...properties } = {}, ...children) {
  const element = Object.assign(document.createElement(tag), properties);
  Object.assign(element.dataset, dataset);
  element.append(...children);
  return element;
}

// Gives a container exactly the wanted children, in order, leaving those already in place alone.
export function syncChildren(parent, wanted) {
  wanted.forEach((child, index) => {
    if (parent.children[index] !== child) parent.insertBefore(child, parent.children[index] ?? null);
  });
  while (parent.children.length > wanted.length) parent.lastElementChild.remove();
}

// Fills in the text of index.html from texts.mjs.
export function fillTexts() {
  for (const element of document.querySelectorAll('[data-text]')) {
    element.textContent = texts[element.dataset.text];
  }
  for (const element of document.querySelectorAll('[data-label]')) {
    element.setAttribute('aria-label', texts[element.dataset.label]);
    if (element.matches('button')) element.title = texts[element.dataset.label];
  }
  for (const element of document.querySelectorAll('[data-placeholder]')) {
    element.placeholder = texts[element.dataset.placeholder];
  }
}

// Closes a dialog when the press starts and ends outside it. A drag that starts inside
// and ends outside, for instance to select text, must not close it.
export function closeOnOutsideClick(dialog) {
  let pressedOutside = false;
  dialog.addEventListener('pointerdown', (event) => {
    pressedOutside = event.target === dialog;
  });
  dialog.addEventListener('click', (event) => {
    if (pressedOutside && event.target === dialog) dialog.close();
  });
}

// Enables or disables two opposite buttons, such as Undo and Redo. A disabled button loses the focus:
// in that case the other one gets it, so that keyboard users keep their place.
export function enablePair(first, isFirstEnabled, second, isSecondEnabled) {
  const focused = document.activeElement;
  first.disabled = !isFirstEnabled;
  second.disabled = !isSecondEnabled;
  if (focused === first && first.disabled) second.focus();
  if (focused === second && second.disabled) first.focus();
}

// Makes screen readers read a message aloud.
export function announce(message) {
  byId('announcer').textContent = message;
}
