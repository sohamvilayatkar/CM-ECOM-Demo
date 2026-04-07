import { readJson, writeJson } from "./storage.js";

const KEY = "demoCart";

export function getCart() {
  return readJson(KEY, []);
}

function setCart(items) {
  writeJson(KEY, items);
}

export function getCartCount() {
  return getCart().reduce((sum, it) => sum + Number(it.qty || 0), 0);
}

export function addToCart(productId, qty) {
  const id = String(productId);
  const q = Math.max(1, Number(qty || 1));
  const cart = getCart();
  const existing = cart.find((x) => x.productId === id);
  if (existing) existing.qty += q;
  else cart.push({ productId: id, qty: q });
  setCart(cart);
}

export function updateQty(productId, qty) {
  const id = String(productId);
  const q = Number(qty);
  const cart = getCart();
  const item = cart.find((x) => x.productId === id);
  if (!item) return;
  if (!Number.isFinite(q) || q <= 0) {
    removeFromCart(id);
    return;
  }
  item.qty = Math.floor(q);
  setCart(cart);
}

export function removeFromCart(productId) {
  const id = String(productId);
  const cart = getCart().filter((x) => x.productId !== id);
  setCart(cart);
}

export function clearCart() {
  localStorage.removeItem(KEY);
}

