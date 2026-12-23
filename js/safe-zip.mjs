// Reads and writes zip files with JSZip, adding the checks that JSZip does not make:
// a zip can be damaged, lie about what it holds, or unpack to thousands of times its size.

import { FileError, MAX_ITEMS } from './tierlist-format.mjs';

// Twice the number of items, because macOS adds a hidden file next to each one.
const MAX_FILES = 2 * MAX_ITEMS + 100;
const MAX_UNPACKED_SIZE = 1024 ** 3; // 1 GB, about 300 photos straight from a phone

// Only loaded when needed. JSZip is not a module: it puts itself in a global variable.
async function loadJSZip() {
  await import('../vendor/jszip/jszip.min.mjs');
  return globalThis.JSZip;
}

// --- Writing ---

// files: [{ path, content }], where content is a text or a Blob.
// Nothing is compressed: images already are, and their bytes must not change.
export async function writeZip(files) {
  const totalSize = files.reduce((total, { content }) => total + (content.size ?? content.length), 0);
  if (totalSize > MAX_UNPACKED_SIZE) throw new FileError('tooBig');

  const JSZip = await loadJSZip();
  const zip = new JSZip();
  for (const { path, content } of files) zip.file(path, content, { createFolders: false });

  // Gathering the pieces ourselves takes three times less memory than asking JSZip for the whole file.
  return new Promise((resolve, reject) => {
    const pieces = [];
    zip.generateInternalStream({ type: 'uint8array', compression: 'STORE' })
      .on('data', (piece) => pieces.push(new Blob([piece])))
      .on('error', reject)
      // This type keeps browsers from adding .zip after the name of the file.
      .on('end', () => resolve(new Blob(pieces, { type: 'application/octet-stream' })))
      .resume();
  });
}

// --- Reading ---

// Returns { has(path), sizeOf(path), unpack(path) }. Nothing is unpacked until unpack() is called.
export async function openZip(file) {
  if (file.size > 1.1 * MAX_UNPACKED_SIZE) throw new FileError('tooBig');
  const contents = await readContents(file);
  const JSZip = await loadJSZip();
  let zip;
  try {
    zip = await JSZip.loadAsync(file);
  } catch (error) {
    console.warn(error);
    throw new FileError('damaged');
  }
  return {
    has: (path) => contents.has(path) && zip.file(path) !== null,
    sizeOf: (path) => contents.get(path).size,
    unpack: (path) => unpack(zip.file(path), contents.get(path)),
  };
}

// Reads the table of contents at the end of the zip, so that a file that is not a zip, holds too much
// or was cut short is refused before it is loaded. Returns a map: path -> { size, checksum }.
// Layout: https://pkware.cachefly.net/webdocs/casestudies/APPNOTE.TXT, sections 4.3.12 and 4.3.16.
async function readContents(file) {
  const tailStart = Math.max(0, file.size - 22 - 0xffff);
  const tail = new DataView(await file.slice(tailStart).arrayBuffer());
  let end = tail.byteLength - 22;
  while (end >= 0 && tail.getUint32(end, true) !== 0x06054b50) end -= 1;
  if (end < 0) {
    const start = new Uint8Array(await file.slice(0, 4).arrayBuffer());
    throw new FileError(String.fromCharCode(...start) === 'PK\x03\x04' ? 'damaged' : 'notZip');
  }

  const [disk, firstDisk, countOnDisk, count] = [4, 6, 8, 10].map((offset) => tail.getUint16(end + offset, true));
  const tableSize = tail.getUint32(end + 12, true);
  const tableStart = tail.getUint32(end + 16, true);
  if (count > MAX_FILES) throw new FileError('tooManyFiles', MAX_FILES);
  // The table must sit right before the end, or JSZip could look for it somewhere else.
  const isConsistent = disk === 0 && firstDisk === 0 && countOnDisk === count
    && tableStart + tableSize === tailStart + end;
  if (!isConsistent) throw new FileError('damaged');

  const table = new DataView(await file.slice(tableStart, tableStart + tableSize).arrayBuffer());
  const contents = new Map();
  let totalSize = 0;
  let fileCount = 0;
  let position = 0;
  while (position < tableSize) {
    if (position + 46 > tableSize || table.getUint32(position, true) !== 0x02014b50) throw new FileError('damaged');
    const [pathLength, extraLength, commentLength] = [28, 30, 32].map((offset) => table.getUint16(position + offset, true));
    const next = position + 46 + pathLength + extraLength + commentLength;
    if (next > tableSize) throw new FileError('damaged');
    const path = new TextDecoder().decode(new Uint8Array(table.buffer, position + 46, pathLength));
    const size = table.getUint32(position + 24, true);
    contents.set(path, { size, checksum: table.getUint32(position + 16, true) });

    totalSize += size;
    fileCount += 1;
    if (totalSize > MAX_UNPACKED_SIZE) throw new FileError('tooBig');
    if (fileCount > MAX_FILES) throw new FileError('tooManyFiles', MAX_FILES);
    position = next;
  }
  return contents;
}

// Unpacks one file, and stops as soon as it turns out to be bigger than announced.
function unpack(entry, { size, checksum }) {
  return new Promise((resolve, reject) => {
    const pieces = [];
    let unpackedSize = 0;
    let crc = 0xffffffff;
    const stream = entry.internalStream('uint8array');

    const finish = (isIntact) => {
      window.removeEventListener('error', fail);
      if (isIntact) {
        resolve(new Blob(pieces));
      } else {
        stream.pause();
        reject(new FileError('damaged'));
      }
    };
    // When the size is wrong, JSZip throws an error outside of any promise and goes silent.
    // Without this, we would wait forever.
    const fail = (event) => {
      event.preventDefault();
      finish(false);
    };
    window.addEventListener('error', fail);

    stream
      .on('data', (piece) => {
        unpackedSize += piece.length;
        if (unpackedSize > size) {
          pieces.length = 0;
          finish(false);
          return;
        }
        crc = updateChecksum(crc, piece);
        pieces.push(piece);
      })
      .on('error', () => finish(false))
      .on('end', () => finish(unpackedSize === size && (crc ^ 0xffffffff) >>> 0 === checksum))
      .resume();
  });
}

// CRC-32, the checksum stored in zip files. It reveals files damaged by a bad copy or download.
const CHECKSUM_TABLE = Uint32Array.from({ length: 256 }, (_, value) => {
  for (let bit = 0; bit < 8; bit += 1) value = value & 1 ? (value >>> 1) ^ 0xedb88320 : value >>> 1;
  return value;
});

function updateChecksum(crc, bytes) {
  for (let index = 0; index < bytes.length; index += 1) {
    crc = CHECKSUM_TABLE[(crc ^ bytes[index]) & 0xff] ^ (crc >>> 8);
  }
  return crc;
}
