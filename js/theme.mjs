// The button that switches between the dark theme and the light one. The colors are in style.css.
// The choice is applied by startup-check.js when the page opens, before anything is drawn.

import { byId } from './dom.mjs';

const root = document.documentElement;
const button = byId('switch-theme');

const isLight = () => root.dataset.theme === 'light';

function update() {
  button.setAttribute('aria-pressed', String(isLight()));
  // The color of the browser's own bars on a phone.
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--background').trim();
}

export function initTheme() {
  button.addEventListener('click', () => {
    root.dataset.theme = isLight() ? 'dark' : 'light';
    try {
      localStorage.setItem('myown-tiermaker-theme', root.dataset.theme);
    } catch { /* storage is blocked: the choice lasts until the page is closed */ }
    update();
  });
  update();
}
