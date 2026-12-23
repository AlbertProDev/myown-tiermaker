// Holds the image files, apart from the list itself: the list only refers to them by id.
// This keeps the list light, which matters for saving often and for undo.

import { newId } from './list.mjs';

const images = new Map(); // image id -> { originalUrl, thumbnailUrl }

export function storeImage({ original, thumbnail }) {
  const id = newId();
  // These addresses only point to the files: nothing is decoded until an <img> uses them.
  images.set(id, { originalUrl: URL.createObjectURL(original), thumbnailUrl: URL.createObjectURL(thumbnail) });
  return id;
}

export function thumbnailUrl(imageId) {
  return images.get(imageId).thumbnailUrl;
}

export function originalUrl(imageId) {
  return images.get(imageId).originalUrl;
}
