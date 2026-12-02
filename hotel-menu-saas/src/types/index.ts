/**
 * @file types/index.ts
 * @description Shared TypeScript type definitions for the Hotel Menu SaaS platform.
 *              Used by both the Guest Menu and Admin Dashboard.
 */

// ── Menu Data Types ─────────────────────────────────────────────────────────

/** Dietary & allergen badge labels shown on menu cards */
export type DietaryTag =
  | "Vegan"
  | "Vegetarian"
  | "Gluten-Free"
  | "Dairy-Free"
  | "Contains Nuts"
  | "Spicy"
  | "Chef's Special"
  | "Signature";

/** A single menu item as stored/managed */
export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;          // e.g. "USD", "EUR", "LKR"
  category: string;          // matches MenuCategory.id
  imageUrl: string;
  dietaryTags: DietaryTag[];
  isAvailable: boolean;      // false = "Out of Stock"
  isFeatured: boolean;       // pinned to top of category
  preparationTime?: number;  // minutes
  calories?: number;
  sortOrder?: number;
}

/** Top-level menu category (tab) */
export interface MenuCategory {
  id: string;
  label: string;
  icon?: string;             // emoji shorthand
  sortOrder: number;
}

// ── Cart & Order Types ──────────────────────────────────────────────────────

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
  specialInstructions?: string;
}

export type OrderStatus = "pending" | "preparing" | "served" | "cancelled";

export interface OrderItemSnapshot {
  id: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
}

export interface Order {
  id: number;
  orderCode: string;
  tableNumber: string;
  guestNotes: string;
  items: OrderItemSnapshot[];
  totalAmount: number;
  currency: string;
  status: OrderStatus;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}

// ── White-Label / Branding Types ────────────────────────────────────────────

/** Per-hotel white-label settings managed from the Admin Dashboard */
export interface HotelBranding {
  hotelName: string;
  logoUrl: string;
  tagline: string;
  primaryColor: string;      // hex, e.g. "#C9A96E"
  accentColor: string;       // hex
  currency: string;
  tablePrefix: string;       // e.g. "Table", "Suite", "Villa"
}

// ── Admin Dashboard Types ───────────────────────────────────────────────────

export type AdminView =
  | "orders"
  | "menu"
  | "categories"
  | "qr"
  | "branding"
  | "analytics";

export interface AdminStats {
  totalItems: number;
  availableItems: number;
  outOfStock: number;
  categories: number;
  pendingOrders?: number;
  totalOrders?: number;
}
