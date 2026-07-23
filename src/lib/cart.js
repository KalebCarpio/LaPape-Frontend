"use client";

import { cartGet, cartSet } from "@/lib/storage";
import { getApplicableUnitPrice, getPricingBreakdown } from "@/lib/pricing";

function sanitizeQuantity(quantity) {
  const parsed = Number(quantity);
  if (!Number.isFinite(parsed)) return 1;
  return Math.max(1, Math.floor(parsed));
}

function sanitizeStock(stock) {
  const parsed = Number(stock);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return Math.floor(parsed);
}

function emitCartUpdate() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("lapape:cart-updated"));
}

export function createCartItem(product, quantity = 1) {
  return {
    id: product.id,
    name: product.name,
    title: product.name,
    sku: product.sku || "",
    imageUrl: product.imageUrl || "",
    image: product.imageUrl || "",
    category: product.category || "",
    description: product.description || "",
    stock: sanitizeStock(product.stock),
    normalPrice: Number(product.price ?? 0),
    price: Number(product.price ?? 0),
    finalPrice: Number(product.finalPrice ?? product.price ?? 0),
    wholesalePrice:
      product.wholesalePrice === null || product.wholesalePrice === undefined || product.wholesalePrice === ""
        ? null
        : Number(product.wholesalePrice),
    wholesaleMinQuantity:
      product.wholesaleMinQuantity === null || product.wholesaleMinQuantity === undefined || product.wholesaleMinQuantity === ""
        ? null
        : Number(product.wholesaleMinQuantity),
    quantity: sanitizeQuantity(quantity),
  };
}

export function normalizeCartItems(items = []) {
  return items
    .map((item) => {
      const quantity = sanitizeQuantity(item.quantity ?? item.qty);
      const stock = sanitizeStock(item.stock);
      const safeQuantity = stock !== null ? Math.min(quantity, Math.max(1, stock)) : quantity;
      return {
        id: item.id,
        title: item.title || item.name || "",
        name: item.name || item.title || "",
        image: item.image || item.imageUrl || "",
        imageUrl: item.imageUrl || item.image || "",
        sku: item.sku || "",
        category: item.category || "",
        description: item.description || "",
        stock,
        normalPrice: Number(item.normalPrice ?? item.price ?? 0),
        price: Number(item.price ?? item.normalPrice ?? 0),
        finalPrice: Number(item.finalPrice ?? item.price ?? item.normalPrice ?? 0),
        wholesalePrice:
          item.wholesalePrice === null || item.wholesalePrice === undefined || item.wholesalePrice === ""
            ? null
            : Number(item.wholesalePrice),
        wholesaleMinQuantity:
          item.wholesaleMinQuantity === null || item.wholesaleMinQuantity === undefined || item.wholesaleMinQuantity === ""
            ? null
            : Number(item.wholesaleMinQuantity),
        quantity: safeQuantity,
      };
    })
    .filter((item) => item.id);
}

export function getCartItems() {
  return normalizeCartItems(cartGet());
}

export function saveCartItems(items) {
  const normalized = normalizeCartItems(items);
  cartSet(normalized);
  emitCartUpdate();
  return normalized;
}

export function addProductToCart(product, quantity = 1) {
  const items = getCartItems();
  const existing = items.find((item) => item.id === product.id);
  const nextQuantity = sanitizeQuantity(quantity);

  if (existing) {
    return saveCartItems(
      items.map((item) => {
        if (item.id !== product.id) return item;
        const stock = sanitizeStock(product.stock ?? item.stock);
        const mergedQuantity = item.quantity + nextQuantity;
        return {
          ...item,
          ...createCartItem(
            { ...item, ...product },
            stock !== null ? Math.min(stock, mergedQuantity) : mergedQuantity
          ),
        };
      })
    );
  }

  return saveCartItems([...items, createCartItem(product, quantity)]);
}

export function updateCartItemQuantity(productId, quantity) {
  return saveCartItems(
    getCartItems().map((item) => {
      if (item.id !== productId) return item;
      const stock = sanitizeStock(item.stock);
      const nextQuantity = sanitizeQuantity(quantity);
      return {
        ...item,
        quantity: stock !== null ? Math.min(stock, nextQuantity) : nextQuantity,
      };
    })
  );
}

export function removeCartItem(productId) {
  return saveCartItems(getCartItems().filter((item) => item.id !== productId));
}

export function clearCart() {
  cartSet([]);
  emitCartUpdate();
}

export function getCartSummary(items = []) {
  const normalized = normalizeCartItems(items);
  const detailedItems = normalized.map((item) => {
    const pricing = getPricingBreakdown(item, item.quantity);
    return {
      ...item,
      normalPrice: Number(item.price ?? 0),
      appliedUnitPrice: getApplicableUnitPrice(item, item.quantity),
      ...pricing,
    };
  });

  return {
    items: detailedItems,
    itemCount: detailedItems.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: detailedItems.reduce((sum, item) => sum + item.subtotal, 0),
  };
}
