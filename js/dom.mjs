// Small helpers to work with the page.

import { texts } from './texts.mjs';

export const byId = (id) => document.getElementById(id);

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
  }
  for (const element of document.querySelectorAll('[data-placeholder]')) {
    element.placeholder = texts[element.dataset.placeholder];
  }
}

// Makes screen readers read a message aloud.
export function announce(message) {
  byId('announcer').textContent = message;
}
