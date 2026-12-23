// The content of tierlist.json, the description at the heart of a .tierlist file.
// The format is documented in docs/format.md: any change here must be reflected there.
//
// A file can come from anyone, so nothing in it is trusted: readDescription() checks every value,
// and builds its result only from what it has checked. Texts stay plain text, never HTML.

import { MAX_ZOOM, TILE_RATIOS } from './framing.mjs';

const FORMAT = 'myown-tiermaker';
const VERSION = 1;

// Far more than a real list needs, but enough to stop a file made to freeze the browser.
export const MAX_ITEMS = 5000;
const MAX_TIERS = 500;
const MAX_TEXT_LENGTH = 1000;

// Why a file was refused. The matching messages are in texts.mjs, under fileErrors.
export class FileError extends Error {
  constructor(reason, detail = '') {
    super(`${reason} ${detail}`.trim());
    this.name = 'FileError';
    this.reason = reason;
    this.detail = detail;
  }
}

// --- Writing ---

// imagePath(imageId) gives the place of an image inside the file.
export function describeList(list, imagePath) {
  const describeItems = (ids) => ids.map((id) => {
    const { type, name, imageId, crop } = list.items[id];
    if (type === 'text') return { type, name };
    return { type, name, image: imagePath(imageId), ...(crop && { crop }) };
  });
  return {
    format: FORMAT,
    version: VERSION,
    title: list.title,
    tileShape: list.tileShape,
    imageFit: list.imageFit,
    tiers: list.tiers.map(({ name, color, items }) => ({ name, color, items: describeItems(items) })),
    unranked: describeItems(list.unranked),
  };
}

// --- Reading ---

// Returns { title, tileShape, imageFit, tiers: [{ name, color, items }], unranked },
// where the items are as in the file. Throws a FileError if anything is wrong.
export function readDescription(json) {
  let data;
  try {
    data = JSON.parse(json);
  } catch {
    throw new FileError('invalidJson');
  }
  if (!isObject(data) || data.format !== FORMAT) throw new FileError('unknownFormat');
  check(Number.isInteger(data.version) && data.version >= 1, 'version');
  if (data.version > VERSION) throw new FileError('tooRecent');

  check(Array.isArray(data.tiers) && data.tiers.length <= MAX_TIERS, 'tiers');
  const description = {
    title: readText(data.title, 'title'),
    tileShape: readChoice(data.tileShape, Object.keys(TILE_RATIOS), 'tileShape'),
    imageFit: readChoice(data.imageFit, ['fill', 'whole'], 'imageFit'),
    tiers: data.tiers.map((tier, index) => readTier(tier, `tiers[${index}]`)),
    unranked: readItems(data.unranked, 'unranked'),
  };
  const itemCount = [description.unranked, ...description.tiers.map((tier) => tier.items)]
    .reduce((total, items) => total + items.length, 0);
  if (itemCount > MAX_ITEMS) throw new FileError('tooManyItems', MAX_ITEMS);
  return description;
}

// "where" tells which value is wrong, for example tiers[2].color
function check(isValid, where) {
  if (!isValid) throw new FileError('invalidContent', where);
}

function isObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readText(value, where) {
  check(typeof value === 'string' && value.length <= MAX_TEXT_LENGTH, where);
  return value;
}

// Optional: without a value, the first choice is the default.
function readChoice(value, choices, where) {
  check(value === undefined || choices.includes(value), where);
  return value ?? choices[0];
}

function readNumber(value, min, max, where) {
  check(typeof value === 'number' && value >= min && value <= max, where);
  return value;
}

function readTier(tier, where) {
  check(isObject(tier), where);
  check(typeof tier.color === 'string' && /^#[0-9a-f]{6}$/i.test(tier.color), `${where}.color`);
  return {
    name: readText(tier.name, `${where}.name`),
    color: tier.color.toLowerCase(),
    items: readItems(tier.items, `${where}.items`),
  };
}

function readItems(items, where) {
  check(Array.isArray(items), where);
  return items.map((item, index) => readItem(item, `${where}[${index}]`));
}

function readItem(item, where) {
  check(isObject(item) && ['text', 'image'].includes(item.type), where);
  const name = readText(item.name, `${where}.name`);
  if (item.type === 'text') return { type: 'text', name };

  // Only files directly inside the images folder can be used.
  check(typeof item.image === 'string' && /^images\/[^/\\]{1,200}$/.test(item.image), `${where}.image`);
  const crop = item.crop === undefined ? undefined : readCrop(item.crop, `${where}.crop`);
  return { type: 'image', name, image: item.image, crop };
}

function readCrop(crop, where) {
  check(isObject(crop), where);
  return {
    zoom: readNumber(crop.zoom, Number.MIN_VALUE, MAX_ZOOM, `${where}.zoom`),
    x: readNumber(crop.x, 0, 1, `${where}.x`),
    y: readNumber(crop.y, 0, 1, `${where}.y`),
  };
}
