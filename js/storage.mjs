// Reads and writes the lists in IndexedDB, the browser's built-in database.
// (localStorage would be simpler, but it is limited to about 5 MB and cannot hold images.)
//
// Three stores:
//   lists     the lists, as described in list.mjs, plus updatedAt
//   images    { id, original, thumbnail }, where the last two are files
//   settings  small values, such as the id of the list opened last
//
// Every change here is a single transaction: the browser applies all of it, or nothing.

const DATABASE_NAME = 'myown-tiermaker';
const DATABASE_VERSION = 1;

let connection = null;

function openDatabase() {
  connection ??= new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      request.result.createObjectStore('lists', { keyPath: 'id' });
      request.result.createObjectStore('images', { keyPath: 'id' });
      request.result.createObjectStore('settings');
    };
    request.onsuccess = () => {
      const database = request.result;
      // Another tab is running a newer version of the app that needs to update the database.
      database.onversionchange = () => database.close();
      database.onclose = () => { connection = null; };
      resolve(database);
    };
    request.onerror = () => {
      connection = null;
      reject(request.error);
    };
  });
  return connection;
}

// Turns a database request into a promise.
function result(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// Runs work(transaction) and waits until the browser confirms that everything is written.
// Inside work(), only wait for database requests: any other wait would end the transaction.
async function transact(storeNames, mode, work) {
  const attempt = async () => {
    const database = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(storeNames, mode);
      let value;
      let failure;
      transaction.oncomplete = () => resolve(value);
      // When the browser cancels everything, its own reason (such as a full disk) is the useful one.
      transaction.onabort = () => reject(transaction.error ?? failure);
      work(transaction).then((returned) => { value = returned; }, (error) => {
        failure = error;
        try {
          transaction.abort(); // undo what was already written
        } catch { /* already cancelled by the browser */ }
      });
    });
  };
  try {
    return await attempt();
  } catch (error) {
    // Browsers sometimes drop the connection, for example when a phone goes to sleep: try once more.
    if (error?.name !== 'InvalidStateError' && error?.name !== 'UnknownError') throw error;
    connection = null;
    return attempt();
  }
}

// If storage is full, frees the images that no saved list uses anymore, then tries once more.
async function retryIfFull(save) {
  try {
    return await save();
  } catch (error) {
    if (error?.name !== 'QuotaExceededError') throw error;
    await deleteUnusedImages();
    return save();
  }
}

function imageIds(list) {
  return Object.values(list.items).filter((item) => item.type === 'image').map((item) => item.imageId);
}

// --- Lists ---

export function loadAllLists() {
  return transact(['lists'], 'readonly', (transaction) => result(transaction.objectStore('lists').getAll()));
}

// Returns { list, images }, or null if the list does not exist.
export function loadList(id) {
  return transact(['lists', 'images'], 'readonly', async (transaction) => {
    const list = await result(transaction.objectStore('lists').get(id));
    if (!list) return null;
    const store = transaction.objectStore('images');
    const images = await Promise.all(imageIds(list).map((imageId) => result(store.get(imageId))));
    return { list, images: images.filter(Boolean) };
  });
}

// Saves the list along with any of its images that are not in the database yet,
// so that a saved list can never refer to a missing image.
export function saveList(list, getImage) {
  return retryIfFull(() => transact(['lists', 'images'], 'readwrite', async (transaction) => {
    const store = transaction.objectStore('images');
    const savedIds = new Set(await result(store.getAllKeys()));
    for (const id of imageIds(list)) {
      const image = savedIds.has(id) ? null : getImage(id);
      if (image) store.put(image);
    }
    transaction.objectStore('lists').put({ ...list, updatedAt: Date.now() });
  }));
}

export function deleteList(id) {
  return transact(['lists', 'images'], 'readwrite', async (transaction) => {
    const store = transaction.objectStore('lists');
    const list = await result(store.get(id));
    if (!list) return;
    store.delete(id);
    await deleteUnused(transaction, imageIds(list));
  });
}

// --- Images ---

// Saves an image and returns the copy that is in the database. From then on, the app no longer
// depends on the file on the disk, which could be moved or deleted.
export async function saveImage(image) {
  await retryIfFull(() => transact(['images'], 'readwrite', (transaction) => (
    result(transaction.objectStore('images').put(image))
  )));
  // This must be a second transaction: until the first one is over, the browser would return
  // a reference to the file on the disk instead of the copy.
  return transact(['images'], 'readonly', (transaction) => result(transaction.objectStore('images').get(image.id)));
}

// Frees the space of images that no list uses anymore.
export function deleteUnusedImages() {
  return transact(['lists', 'images'], 'readwrite', async (transaction) => {
    await deleteUnused(transaction, await result(transaction.objectStore('images').getAllKeys()));
  });
}

// Duplicated lists share their images, so every list has to be checked first.
async function deleteUnused(transaction, candidateIds) {
  const lists = await result(transaction.objectStore('lists').getAll());
  const usedIds = new Set(lists.flatMap(imageIds));
  for (const id of candidateIds) {
    if (!usedIds.has(id)) transaction.objectStore('images').delete(id);
  }
}

// --- Settings ---

export function loadSetting(name) {
  return transact(['settings'], 'readonly', (transaction) => result(transaction.objectStore('settings').get(name)));
}

export function saveSetting(name, value) {
  return transact(['settings'], 'readwrite', (transaction) => result(transaction.objectStore('settings').put(value, name)));
}
