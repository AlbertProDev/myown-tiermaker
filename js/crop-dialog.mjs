// The "Adjust image" window: move and zoom an image inside its tile.
// The image file is never modified, only the crop saved in the list.

import { applyPlacement, cropFromPlacement, MAX_ZOOM, placeImage, wholeImageZoom } from './framing.mjs';
import { byId, closeOnOutsideClick, itemElement } from './dom.mjs';
import { originalUrl } from './image-store.mjs';
import { imageItems, setCrop } from './list.mjs';
import { change, getList } from './store.mjs';
import { texts } from './texts.mjs';

const dialog = byId('crop-dialog');
const frame = byId('crop-frame');
const picture = byId('crop-image');
const zoomInput = byId('crop-zoom');

let image = null; // the item being adjusted, with the crop as it is on screen
let isModified = false;

export function openCropDialog(itemId) {
  show(getList().items[itemId]);
  dialog.showModal();
  dialog.focus();
}

function show(item) {
  image = item;
  isModified = false;
  picture.src = originalUrl(item.imageId);
  zoomInput.min = wholeImageZoom(item, getList().tileShape);
  zoomInput.max = MAX_ZOOM;

  const images = imageItems(getList());
  const index = images.findIndex((other) => other.id === item.id);
  byId('crop-title').textContent = texts.cropTitle(item.name);
  byId('crop-position').textContent = texts.position(index + 1, images.length);
  byId('crop-previous').disabled = index === 0;
  byId('crop-next').disabled = index === images.length - 1;
  draw();
}

function draw() {
  const placement = placeImage(image, getList());
  applyPlacement(picture, placement);
  zoomInput.value = placement.zoom;
}

// Going through placeImage() keeps the crop within its limits.
function setDraft(crop) {
  const before = placeImage(image, getList());
  const after = placeImage({ ...image, crop }, getList());
  // Pushing an image against an edge changes nothing, so it must not count as an adjustment.
  if (['zoom', 'left', 'top'].every((key) => Math.abs(after[key] - before[key]) < 1e-6)) return;
  image = { ...image, crop: cropFromPlacement(after) };
  isModified = true;
  draw();
}

const currentCrop = () => cropFromPlacement(placeImage(image, getList()));

function zoomTo(zoom) {
  setDraft({ ...currentCrop(), zoom });
}

// Distances are in fractions of the frame.
function moveBy(horizontal, vertical) {
  const { width, height } = placeImage(image, getList());
  const { zoom, x, y } = currentCrop();
  setDraft({ zoom, x: x - horizontal / width, y: y - vertical / height });
}

function save() {
  if (isModified) change((list) => setCrop(list, image.id, image.crop));
  isModified = false;
}

function showNeighbour(step) {
  save();
  const images = imageItems(getList());
  show(images[images.findIndex((other) => other.id === image.id) + step]);
}

// One finger or the mouse moves the image; two fingers also zoom.
function listenToPointers() {
  const pointers = new Map(); // pointer id -> { x, y }

  const measure = () => {
    const [first, second = first] = pointers.values();
    return {
      x: (first.x + second.x) / 2,
      y: (first.y + second.y) / 2,
      spread: Math.hypot(first.x - second.x, first.y - second.y),
    };
  };

  frame.addEventListener('pointerdown', (event) => {
    frame.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  });
  frame.addEventListener('pointermove', (event) => {
    if (!pointers.has(event.pointerId)) return;
    const before = measure();
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const after = measure();
    moveBy((after.x - before.x) / frame.clientWidth, (after.y - before.y) / frame.clientHeight);
    if (before.spread > 0) zoomTo(currentCrop().zoom * (after.spread / before.spread));
  });
  for (const type of ['pointerup', 'pointercancel']) {
    frame.addEventListener(type, (event) => pointers.delete(event.pointerId));
  }
}

export function initCropDialog() {
  listenToPointers();
  frame.addEventListener('wheel', (event) => {
    event.preventDefault();
    zoomTo(currentCrop().zoom * Math.exp(-event.deltaY / 500));
  }, { passive: false });
  frame.addEventListener('keydown', (event) => {
    const step = { ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, -0.05], ArrowDown: [0, 0.05] }[event.key];
    if (!step) return;
    event.preventDefault();
    moveBy(...step);
  });
  zoomInput.addEventListener('input', () => zoomTo(Number(zoomInput.value)));

  // Back to automatic: the image follows the setting of the list again.
  byId('crop-reset').addEventListener('click', () => {
    image = { ...image, crop: undefined };
    isModified = true;
    draw();
  });
  byId('crop-previous').addEventListener('click', () => showNeighbour(-1));
  byId('crop-next').addEventListener('click', () => showNeighbour(1));

  closeOnOutsideClick(dialog);
  dialog.addEventListener('close', () => {
    save();
    picture.removeAttribute('src'); // frees the memory used by the full size image
    itemElement(image.id)?.focus({ preventScroll: true });
  });
}
