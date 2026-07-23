"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  addProductToCart,
  clearCart,
  getCartItems,
  getCartSummary,
  removeCartItem,
  updateCartItemQuantity,
} from "@/lib/cart";

const CartContext = createContext(null);

function buildCartState() {
  const items = getCartItems();
  const summary = getCartSummary(items);

  return {
    items: summary.items,
    itemCount: summary.itemCount,
    subtotal: summary.subtotal,
    hydrated: true,
  };
}

export default function CartProvider({ children }) {
  const [state, setState] = useState({
    items: [],
    itemCount: 0,
    subtotal: 0,
    hydrated: false,
  });

  useEffect(() => {
    const sync = () => setState(buildCartState());

    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("lapape:cart-updated", sync);

    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("lapape:cart-updated", sync);
    };
  }, []);

  const value = useMemo(
    () => ({
      ...state,
      addItem(product, quantity = 1) {
        addProductToCart(product, quantity);
        setState(buildCartState());
      },
      updateItemQuantity(productId, quantity) {
        updateCartItemQuantity(productId, quantity);
        setState(buildCartState());
      },
      removeItem(productId) {
        removeCartItem(productId);
        setState(buildCartState());
      },
      clear() {
        clearCart();
        setState(buildCartState());
      },
    }),
    [state]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart debe usarse dentro de CartProvider.");
  }

  return context;
}
