import { PRODUCTS, getStock } from '../data/products.js';

const STORAGE_KEY = 'bag';
const listeners = new Set();

function loadBag() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

let bag = loadBag();

function persistAndNotify() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bag));
  } catch {
    // Ignore storage quota or private-mode errors
  }
  for (const fn of listeners) fn(getBag());
}

function stockLimitFor(id, colour, size) {
  const product = PRODUCTS[id];
  if (!product) return 0;
  const colourIndex = product.colours.indexOf(colour);
  if (colourIndex < 0) return 0;
  return getStock(id, colourIndex)[size] ?? 0;
}

export function getBag() {
  return bag.map((item) => ({ ...item }));
}

export function addItem(id, colour, size) {
  const limit = stockLimitFor(id, colour, size);
  if (limit <= 0) return false;

  const existing = bag.find((item) => item.id === id && item.colour === colour && item.size === size);
  if (existing) {
    if (existing.qty >= limit) return false;
    existing.qty += 1;
  } else {
    bag.push({ id, colour, size, qty: 1 });
  }

  persistAndNotify();
  return true;
}

export function changeQty(index, delta) {
  const item = bag[index];
  if (!item) return;

  const next = item.qty + delta;
  if (next <= 0) {
    bag.splice(index, 1);
  } else {
    const limit = stockLimitFor(item.id, item.colour, item.size);
    if (next > limit) return;
    item.qty = next;
  }

  persistAndNotify();
}

export function getCount() {
  return bag.reduce((sum, item) => sum + item.qty, 0);
}

export function getTotal() {
  return bag.reduce((sum, item) => {
    const product = PRODUCTS[item.id];
    return sum + (product ? product.price * item.qty : 0);
  }, 0);
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
