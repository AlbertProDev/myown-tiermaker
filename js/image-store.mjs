// Holds the image files of the current list, apart from the list itself, which only refers to them by id.
// This keeps the list light, which matters for saving often and for undo.

import { newId } from './list.mjs';
import { saveImage } from './storage.mjs';

const images = new Map(); // image id -> { image: { id, original, thumbnail }, originalUrl, thumbnailUrl }

function remember(image) {
  images.set(image.id, {
    image,
    // These addresses only point to the files: nothing is decoded until an <img> uses them.
    originalUrl: URL.createObjectURL(image.original),
    thumbnailUrl: URL.createObjectURL(image.thumbnail),
  });
}

// Adds a new image and returns its id.
export async function storeImage({ original, thumbnail }) {
  const image = { id: newId(), original, thumbnail };
  try {
    remember(await saveImage(image));
  } catch {
    // Not saved, for example because storage is full: keep a copy in memory, so that the image can
    // still be used. Saving the list will try again, and tell the user if it fails.
    const copy = new Blob([await original.arrayBuffer()], { type: original.type });
    remember({ ...image, original: copy, thumbnail: thumbnail === original ? copy : thumbnail });
  }
  return image.id;
}

// Switches to the images of another list, and forgets the others.
export function useImages(newImages) {
  const previous = new Map(images);
  images.clear();
  for (const image of newImages) {
    if (previous.has(image.id)) images.set(image.id, previous.get(image.id));
    else remember(image);
    previous.delete(image.id);
  }
  for (const { originalUrl, thumbnailUrl } of previous.values()) {
    URL.revokeObjectURL(originalUrl);
    URL.revokeObjectURL(thumbnailUrl);
  }
}

export function getImage(imageId) {
  return images.get(imageId)?.image;
}

export function thumbnailUrl(imageId) {
  return images.get(imageId)?.thumbnailUrl ?? '';
}

export function originalUrl(imageId) {
  return images.get(imageId)?.originalUrl ?? '';
}
