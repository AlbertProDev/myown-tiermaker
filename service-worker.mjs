// Keeps a copy of the app in the browser, so that it opens without a connection.
//
// It only handles the files of the app, listed in offline-files.json: when you add a file to the app,
// add it there too. Tier lists are in IndexedDB (js/storage.mjs), and are never touched here.
//
// There is no version number to update. Each time the app opens, we ask the server which files have changed,
// and update the copy before showing the page. The update is all or nothing, so that files from two versions
// are never mixed. Without a connection, or if it is too slow, the copy is used as it is.

const FILE_LIST = 'offline-files.json';
const MAX_WAIT = 3000; // milliseconds

// All the projects of a GitHub Pages account share the same storage: the address tells the copies apart.
const SCOPE = self.registration.scope;
const COPY = `myown-tiermaker ${SCOPE}`;

const IS_LOCAL = ['localhost', '127.0.0.1', '[::1]'].includes(self.location.hostname);

self.addEventListener('install', (event) => {
  event.waitUntil(updateCopy());
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(SCOPE)) return;
  const { pathname } = new URL(request.url);
  const path = pathname.slice(new URL(SCOPE).pathname.length);
  if (request.mode !== 'navigate') event.respondWith(getFile(request));
  else if (path === '' || path === 'index.html') event.respondWith(openApp(request));
});

// The server answers, but the app is no longer there.
class AppGoneError extends Error {}

// "no-cache" does not mean downloading everything again: for an unchanged file, the server just says so.
async function updateCopy(signal) {
  const files = await loadFileList(signal);
  const copy = await caches.open(COPY);
  // Saves every file, or none if a single one fails.
  await copy.addAll(files.map((file) => new Request(file, { cache: 'no-cache', signal })));

  const addresses = new Set(files.map((file) => new URL(file, SCOPE).href));
  for (const request of await copy.keys()) {
    if (!addresses.has(request.url)) await copy.delete(request); // no longer part of the app
  }
}

async function loadFileList(signal) {
  const response = await fetch(FILE_LIST, { cache: 'no-cache', signal });
  if (response.status === 404) throw new AppGoneError();
  if (!response.ok) throw new Error(`${FILE_LIST}: error ${response.status}`);
  try {
    return await response.json();
  } catch (error) {
    throw error instanceof SyntaxError ? new AppGoneError() : error;
  }
}

async function openApp(request) {
  const timeout = new AbortController();
  const timer = setTimeout(() => timeout.abort(), MAX_WAIT);
  try {
    await updateCopy(timeout.signal);
  } catch (error) {
    // http://localhost:8000 is often used later for another project: step aside, to let it appear.
    // On a real site, keep the copy instead: it is the only way left to open the saved tier lists.
    if (error instanceof AppGoneError && IS_LOCAL) {
      await caches.delete(COPY);
      await self.registration.unregister();
      return fetch(request);
    }
    console.warn('Opening the offline copy, as the app could not be updated.', error);
  } finally {
    clearTimeout(timer);
  }
  return await findInCopy('./') ?? fetch(request);
}

async function getFile(request) {
  const file = await findInCopy(request);
  if (file) return file;
  console.warn(`Not in ${FILE_LIST}, so not available offline: ${request.url}`);
  return fetch(request);
}

async function findInCopy(request) {
  const file = await caches.match(request, { cacheName: COPY, ignoreSearch: true, ignoreVary: true });
  if (!file) return undefined;
  // Servers often allow browsers to reuse a file for a few minutes without asking again (10 on GitHub Pages).
  // After an update, the page would then get old files from the browser's memory, mixed with new ones.
  const headers = new Headers(file.headers);
  headers.set('Cache-Control', 'no-store');
  return new Response(file.body, { headers });
}
