// Starts the service worker, which makes the app available offline and lets it be installed.

export function initOffline() {
  // Browsers only allow it on https:// addresses and on localhost. Elsewhere, the app works, but only online.
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('service-worker.mjs').catch((error) => {
    console.warn('The app will not be available offline.', error);
  });
}
