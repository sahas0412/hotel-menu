/**
 * @file context/CartContext.tsx
 * @description Global shopping cart state using React Context + useReducer.
 *              Wraps the Guest Menu app so any component can read/modify the cart.
 */

"use client";

import React, { createContext, useContext, useReducer, useCallback } from "react";
import { CartItem, MenuItem } from "@/types";

// ── State & Actions ──────────────────────────────────────────────────────────

interface CartState {
  items: CartItem[];
}

type CartAction =
  | { type: "ADD_ITEM"; payload: MenuItem }
  | { type: "REMOVE_ITEM"; payload: string }        // item id
  | { type: "INCREMENT"; payload: string }
  | { type: "DECREMENT"; payload: string }
  | { type: "CLEAR_CART" };

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "ADD_ITEM": {
      const existing = state.items.find((i) => i.menuItem.id === action.payload.id);
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.menuItem.id === action.payload.id
              ? { ...i, quantity: i.quantity + 1 }
              : i
          ),
        };
      }
      return { items: [...state.items, { menuItem: action.payload, quantity: 1 }] };
    }
    case "REMOVE_ITEM":
      return { items: state.items.filter((i) => i.menuItem.id !== action.payload) };
    case "INCREMENT":
      return {
        items: state.items.map((i) =>
          i.menuItem.id === action.payload ? { ...i, quantity: i.quantity + 1 } : i
        ),
      };
    case "DECREMENT":
      return {
        items: state.items
          .map((i) =>
            i.menuItem.id === action.payload ? { ...i, quantity: i.quantity - 1 } : i
          )
          .filter((i) => i.quantity > 0),
      };
    case "CLEAR_CART":
      return { items: [] };
    default:
      return state;
  }
}

// ── Context ──────────────────────────────────────────────────────────────────

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
  addItem: (item: MenuItem) => void;
  removeItem: (id: string) => void;
  increment: (id: string) => void;
  decrement: (id: string) => void;
  clearCart: () => void;
  getItemQuantity: (id: string) => number;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

// ── Provider ─────────────────────────────────────────────────────────────────

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, { items: [] });

  const addItem     = useCallback((item: MenuItem) => dispatch({ type: "ADD_ITEM",     payload: item }), []);
  const removeItem  = useCallback((id: string)     => dispatch({ type: "REMOVE_ITEM",  payload: id }),  []);
  const increment   = useCallback((id: string)     => dispatch({ type: "INCREMENT",    payload: id }),  []);
  const decrement   = useCallback((id: string)     => dispatch({ type: "DECREMENT",    payload: id }),  []);
  const clearCart   = useCallback(()               => dispatch({ type: "CLEAR_CART" }),                  []);
  const getItemQuantity = useCallback(
    (id: string) => state.items.find((i) => i.menuItem.id === id)?.quantity ?? 0,
    [state.items]
  );

  const totalItems = state.items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = state.items.reduce((sum, i) => sum + i.menuItem.price * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items: state.items, totalItems, totalPrice, addItem, removeItem, increment, decrement, clearCart, getItemQuantity }}
    >
      {children}
    </CartContext.Provider>
  );
}

// ── Hook ──────────────────────────────────────────────────────────────────────

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
