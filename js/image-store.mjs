// Holds the image files, apart from the list itself: the list only refers to them by id.
// This keeps the list light, which matters for saving often and for undo.

import { newId } from './list.mjs';

const images = new Map(); // image id -> { original, thumbnail, url }

export function storeImage({ original, thumbnail }) {
  const id = newId();
  images.set(id, { original, thumbnail, url: URL.createObjectURL(thumbnail) });
  return id;
}

export function thumbnailUrl(imageId) {
  return images.get(imageId).url;
}
