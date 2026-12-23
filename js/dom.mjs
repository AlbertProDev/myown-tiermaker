// Petits outils pour manipuler la page.

import { texts } from './texts.mjs';

export const byId = (id) => document.getElementById(id);

// Crée un élément HTML. Les textes passent par textContent : ils ne sont jamais lus comme du HTML.
// Exemple : create('button', { type: 'button', textContent: 'Ajouter', dataset: { zone: 'abc' } })
export function create(tag, { dataset, ...properties } = {}, ...children) {
  const element = Object.assign(document.createElement(tag), properties);
  Object.assign(element.dataset, dataset);
  element.append(...children);
  return element;
}

// Donne à un conteneur exactement les enfants voulus, dans l'ordre, sans toucher à ceux déjà en place.
export function syncChildren(parent, wanted) {
  wanted.forEach((child, index) => {
    if (parent.children[index] !== child) parent.insertBefore(child, parent.children[index] ?? null);
  });
  while (parent.children.length > wanted.length) parent.lastElementChild.remove();
}

// Remplit les textes d'index.html à partir de texts.mjs.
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

// Fait lire un message par les lecteurs d'écran.
export function announce(message) {
  byId('announcer').textContent = message;
}
