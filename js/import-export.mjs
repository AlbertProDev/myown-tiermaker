// Exports the current list as a picture or as a .tierlist file, and imports such files as new lists.

import { drawBoard } from './board-image.mjs';
import { byId, closeOnOutsideClick } from './dom.mjs';
import { getImage } from './image-store.mjs';
import { importList } from './lists.mjs';
import { showNotice } from './notice.mjs';
import { runInOrder } from './queue.mjs';
import { getList } from './store.mjs';
import { texts } from './texts.mjs';
import { readListFile, writeListFile } from './tierlist-file.mjs';

const exportDialog = byId('export-dialog');

// makeFile(list) returns { file, extension, message(fileName) }.
// Uses what is on screen rather than the database: exporting is the way out when saving fails.
function exportAs(makeFile) {
  exportDialog.close();
  runInOrder(async () => {
    const list = getList();
    showNotice(texts.exporting, { silent: true });
    try {
      const { file, extension, message } = await makeFile(list);
      const name = `${toFileName(list.title)}.${extension}`;
      download(file, name);
      showNotice(message(name));
    } catch (error) {
      console.error(error);
      showNotice(texts.exportFailed(describe(error)), { isError: true });
    }
  });
}

function exportPicture() {
  const options = { showTitle: byId('show-title').checked, showUnranked: byId('show-unranked').checked };
  exportAs(async (list) => {
    const { file, width, height } = await drawBoard(list, options, getImage, (index, total) => {
      showNotice(texts.drawing(index, total), { silent: true });
    });
    return { file, extension: 'png', message: (name) => texts.pictureExported(name, width, height) };
  });
}

function exportListFile() {
  exportAs(async (list) => (
    { file: await writeListFile(list, getImage), extension: 'tierlist', message: texts.listExported }
  ));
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

  byId('export-list').addEventListener('click', () => exportDialog.showModal());
  byId('export-picture').addEventListener('click', exportPicture);
  byId('export-file').addEventListener('click', exportListFile);
  closeOnOutsideClick(exportDialog);

  byId('import-list').addEventListener('click', () => input.click());
  input.addEventListener('change', () => {
    const files = [...input.files];
    input.value = '';
    byId('lists-dialog').close();
    importFiles(files);
  });
}
