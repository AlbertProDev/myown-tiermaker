// Exports the current list to a .tierlist file, and imports such files as new lists.

import { byId } from './dom.mjs';
import { getImage } from './image-store.mjs';
import { importList } from './lists.mjs';
import { showNotice } from './notice.mjs';
import { runInOrder } from './queue.mjs';
import { getList } from './store.mjs';
import { texts } from './texts.mjs';
import { readListFile, writeListFile } from './tierlist-file.mjs';

// Uses what is on screen rather than the database: exporting is the way out when saving fails.
async function exportCurrentList() {
  const list = getList();
  showNotice(texts.exporting, { silent: true });
  try {
    const file = await writeListFile(list, getImage);
    const name = `${toFileName(list.title)}.tierlist`;
    download(file, name);
    showNotice(texts.exported(name));
  } catch (error) {
    console.error(error);
    showNotice(texts.exportFailed(describe(error)), { isError: true });
  }
}

// Removes what file systems do not allow in a name.
function toFileName(title) {
  const allowed = title.replace(/[\\/:*?"<>|\p{Cc}\u202a-\u202e\u2066-\u2069]/gu, ' ').replace(/\s+/g, ' ');
  const shortened = [...allowed].slice(0, 80).join('').replace(/^[. ]+|[. ]+$/g, '');
  return shortened || texts.untitled;
}

function download(file, name) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = name;
  link.click();
  // The browser may still be reading the file: leave it plenty of time.
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}

export async function importFiles(files) {
  const titles = [];
  const failures = [];
  for (const file of files) {
    showNotice(texts.importing(file.name), { silent: true });
    try {
      const list = await importList(() => readListFile(file, (index, total) => {
        showNotice(texts.importingImages(file.name, index, total), { silent: true });
      }));
      titles.push(list.title.trim() || texts.untitled);
    } catch (error) {
      console.warn(error);
      failures.push(texts.importFailed(file.name, describe(error)));
    }
  }
  if (failures.length) showNotice(failures.join('\n'), { isError: true });
  else showNotice(texts.imported(titles));
}

function describe({ name, reason, detail }) {
  if (reason) return texts.fileErrors[reason](detail);
  if (name === 'QuotaExceededError') return texts.fileErrors.noSpace();
  return texts.fileErrors.unexpected(name);
}

export function initImportExport() {
  const input = byId('import-input');

  byId('export-list').addEventListener('click', () => runInOrder(exportCurrentList));
  byId('import-list').addEventListener('click', () => input.click());
  input.addEventListener('change', () => {
    const files = [...input.files];
    input.value = '';
    byId('lists-dialog').close();
    importFiles(files);
  });
}
