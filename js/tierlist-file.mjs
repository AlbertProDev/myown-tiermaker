// Turns a list into a .tierlist file, and back. It is a zip that holds tierlist.json and the original images.

import { readImage } from './image-files.mjs';
import { buildList, imageItems, newId, newImageItem, newTextItem } from './list.mjs';
import { openZip, writeZip } from './safe-zip.mjs';
import { FileError, describeList, readDescription } from './tierlist-format.mjs';

const DESCRIPTION = 'tierlist.json';
const MAX_DESCRIPTION_SIZE = 10 * 1024 ** 2; // 10 MB

const EXTENSIONS = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/gif': 'gif',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'image/bmp': 'bmp',
};

export function isListFile(file) {
  return /\.(tierlist|zip)$/i.test(file.name);
}

// Returns the file, as a Blob. getImage(imageId) gives { original }.
export async function writeListFile(list, getImage) {
  const images = new Map(); // image id -> { path, content }
  for (const { imageId, name } of imageItems(list)) {
    if (images.has(imageId)) continue;
    const original = getImage(imageId)?.original;
    if (!original) throw new FileError('missingImage', name);
    const number = String(images.size + 1).padStart(3, '0');
    images.set(imageId, { path: `images/${number}.${EXTENSIONS[original.type]}`, content: original });
  }

  const description = JSON.stringify(describeList(list, (imageId) => images.get(imageId).path), null, 2);
  readDescription(description); // better to fail now than on the day the file is needed
  return writeZip([{ path: DESCRIPTION, content: description }, ...images.values()]);
}

// Checks the whole file and returns { list, images }, ready to be saved, or throws a FileError.
// Nothing is saved here. Files that tierlist.json does not mention are ignored.
export async function readListFile(file, onProgress) {
  const zip = await openZip(file);
  if (!zip.has(DESCRIPTION)) throw new FileError('noDescription');
  if (zip.sizeOf(DESCRIPTION) > MAX_DESCRIPTION_SIZE) throw new FileError('tooBig');
  const description = readDescription(await (await zip.unpack(DESCRIPTION)).text());

  const items = [...description.tiers.flatMap((tier) => tier.items), ...description.unranked];
  const paths = [...new Set(items.filter((item) => item.type === 'image').map((item) => item.image))];
  const missing = paths.find((path) => !zip.has(path));
  if (missing) throw new FileError('missingImage', missing);

  const images = new Map(); // path -> { id, original, thumbnail, width, height }
  for (const [index, path] of paths.entries()) {
    onProgress(index + 1, paths.length);
    const content = await zip.unpack(path);
    try {
      images.set(path, { id: newId(), ...await readImage(content) });
    } catch {
      throw new FileError('invalidImage', path);
    }
  }

  const toItem = ({ type, name, image, crop }) => {
    if (type === 'text') return newTextItem(name);
    const { id, width, height } = images.get(image);
    return { ...newImageItem(name, id, { width, height }), ...(crop && { crop }) };
  };
  const list = buildList({
    ...description,
    tiers: description.tiers.map((tier) => ({ ...tier, items: tier.items.map(toItem) })),
    unranked: description.unranked.map(toItem),
  });
  return { list, images: [...images.values()].map(({ id, original, thumbnail }) => ({ id, original, thumbnail })) };
}
