/**
 * @file lib/db.ts
 * @description Persistence layer backed by Neon Serverless PostgreSQL (`DATABASE_URL` / `POSTGRES_URL`),
 *              with a transparent local JSON fallback for zero-config local development.
 */

import fs from "fs";
import path from "path";
import crypto from "crypto";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import {
  DietaryTag,
  HotelBranding,
  MenuItem,
  Order,
  OrderItemSnapshot,
  OrderStatus,
} from "@/types";
import { defaultBranding, menuItems as seedMenuItems } from "@/lib/data";

// ── Connection Helpers ──────────────────────────────────────────────────────

function getDatabaseUrl(): string | null {
  const url = process.env.DATABASE_URL?.trim() || process.env.POSTGRES_URL?.trim();
  return url && url.length > 0 ? url : null;
}

export function getStorageMode(): "neon" | "local-fallback" {
  return getDatabaseUrl() ? "neon" : "local-fallback";
}

let cachedSql: NeonQueryFunction<false, false> | null = null;
let cachedDbUrl: string | null = null;
let schemaReadyPromise: Promise<void> | null = null;

function getSql(): NeonQueryFunction<false, false> {
  const dbUrl = getDatabaseUrl();
  if (!dbUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }
  if (!cachedSql || cachedDbUrl !== dbUrl) {
    cachedSql = neon(dbUrl, { fetchOptions: { cache: "no-store" } });
    cachedDbUrl = dbUrl;
    schemaReadyPromise = null;
  }
  return cachedSql;
}

/**
 * Ensures tables exist and seeds initial luxury menu & branding if empty.
 * Runs at most once per serverless instance cold start.
 */
async function ensureNeonReady(): Promise<NeonQueryFunction<false, false>> {
  const sql = getSql();
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS branding_settings (
          id INTEGER PRIMARY KEY DEFAULT 1,
          hotel_name TEXT NOT NULL DEFAULT 'The Grand Lumière',
          logo_url TEXT NOT NULL DEFAULT '',
          tagline TEXT NOT NULL DEFAULT 'A Culinary Journey Beyond Compare',
          primary_color TEXT NOT NULL DEFAULT '#C9A96E',
          accent_color TEXT NOT NULL DEFAULT '#1C1C1E',
          currency TEXT NOT NULL DEFAULT 'USD',
          table_prefix TEXT NOT NULL DEFAULT 'Table',
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS menu_items (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          description TEXT NOT NULL DEFAULT '',
          price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
          currency TEXT NOT NULL DEFAULT 'USD',
          category TEXT NOT NULL,
          image_url TEXT NOT NULL DEFAULT '',
          dietary_tags JSONB NOT NULL DEFAULT '[]'::jsonb,
          is_available BOOLEAN NOT NULL DEFAULT true,
          is_featured BOOLEAN NOT NULL DEFAULT false,
          preparation_time INTEGER,
          calories INTEGER,
          sort_order INTEGER NOT NULL DEFAULT 0,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS orders (
          id SERIAL PRIMARY KEY,
          order_code TEXT NOT NULL UNIQUE,
          table_number TEXT NOT NULL,
          guest_notes TEXT NOT NULL DEFAULT '',
          items JSONB NOT NULL DEFAULT '[]'::jsonb,
          total_amount NUMERIC(10, 2) NOT NULL CHECK (total_amount >= 0),
          currency TEXT NOT NULL DEFAULT 'USD',
          status TEXT NOT NULL DEFAULT 'pending',
          is_read BOOLEAN NOT NULL DEFAULT false,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      // Seed default branding once
      await sql`
        INSERT INTO branding_settings (
          id, hotel_name, logo_url, tagline, primary_color, accent_color, currency, table_prefix
        ) VALUES (
          1,
          ${defaultBranding.hotelName},
          ${defaultBranding.logoUrl},
          ${defaultBranding.tagline},
          ${defaultBranding.primaryColor},
          ${defaultBranding.accentColor},
          ${defaultBranding.currency},
          ${defaultBranding.tablePrefix}
        )
        ON CONFLICT (id) DO NOTHING
      `;

      // Seed menu items only when menu_items table is completely empty
      const countRows = await sql`SELECT COUNT(*)::int AS cnt FROM menu_items`;
      const count = Number(countRows[0]?.cnt ?? 0);
      if (count === 0) {
        for (let idx = 0; idx < seedMenuItems.length; idx++) {
          const item = seedMenuItems[idx];
          await sql`
            INSERT INTO menu_items (
              id, name, description, price, currency, category, image_url,
              dietary_tags, is_available, is_featured, preparation_time, calories, sort_order
            ) VALUES (
              ${item.id},
              ${item.name},
              ${item.description},
              ${item.price},
              ${item.currency},
              ${item.category},
              ${item.imageUrl},
              ${JSON.stringify(item.dietaryTags)}::jsonb,
              ${item.isAvailable},
              ${item.isFeatured},
              ${item.preparationTime ?? null},
              ${item.calories ?? null},
              ${idx}
            )
            ON CONFLICT (id) DO NOTHING
          `;
        }
      }
    })().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }

  await schemaReadyPromise;
  return sql;
}

// ── Local Dev JSON Fallback (used ONLY if DATABASE_URL is unset) ────────────

interface LocalStore {
  branding: HotelBranding;
  menuItems: MenuItem[];
  orders: Order[];
  nextOrderId: number;
}

const LOCAL_STORE_PATH = path.join(process.cwd(), ".local-db", "store.json");
let memoryStore: LocalStore | null = null;

function createSeedStore(): LocalStore {
  return {
    branding: { ...defaultBranding },
    menuItems: seedMenuItems.map((item, idx) => ({ ...item, sortOrder: idx })),
    orders: [],
    nextOrderId: 1,
  };
}

function readLocalStore(): LocalStore {
  try {
    if (fs.existsSync(LOCAL_STORE_PATH)) {
      const raw = fs.readFileSync(LOCAL_STORE_PATH, "utf8");
      const parsed = JSON.parse(raw) as LocalStore;
      if (parsed && parsed.branding && Array.isArray(parsed.menuItems)) {
        return {
          branding: parsed.branding,
          menuItems: parsed.menuItems,
          orders: Array.isArray(parsed.orders) ? parsed.orders : [],
          nextOrderId: typeof parsed.nextOrderId === "number" ? parsed.nextOrderId : 1,
        };
      }
    }
  } catch {
    // Fall through to in-memory seed store
  }

  if (!memoryStore) {
    memoryStore = createSeedStore();
    writeLocalStore(memoryStore);
  }
  return memoryStore;
}

function writeLocalStore(store: LocalStore): void {
  memoryStore = store;
  try {
    fs.mkdirSync(path.dirname(LOCAL_STORE_PATH), { recursive: true });
    fs.writeFileSync(LOCAL_STORE_PATH, JSON.stringify(store, null, 2), "utf8");
  } catch {
    // Read-only environments fall back to in-memory store
  }
}

// ── Row Mappers ─────────────────────────────────────────────────────────────

function parseJsonArray<T>(raw: unknown): T[] {
  if (Array.isArray(raw)) return raw as T[];
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as T[]) : [];
    } catch {
      return [];
    }
  }
  return [];
}

function mapMenuRow(row: Record<string, unknown>): MenuItem {
  return {
    id: String(row.id),
    name: String(row.name),
    description: String(row.description ?? ""),
    price: Number(row.price),
    currency: String(row.currency ?? "USD"),
    category: String(row.category),
    imageUrl: String(row.image_url ?? ""),
    dietaryTags: parseJsonArray<DietaryTag>(row.dietary_tags),
    isAvailable: Boolean(row.is_available),
    isFeatured: Boolean(row.is_featured),
    preparationTime:
      row.preparation_time !== null && row.preparation_time !== undefined
        ? Number(row.preparation_time)
        : undefined,
    calories:
      row.calories !== null && row.calories !== undefined ? Number(row.calories) : undefined,
    sortOrder:
      row.sort_order !== null && row.sort_order !== undefined ? Number(row.sort_order) : 0,
  };
}

function mapBrandingRow(row: Record<string, unknown>): HotelBranding {
  return {
    hotelName: String(row.hotel_name ?? defaultBranding.hotelName),
    logoUrl: String(row.logo_url ?? ""),
    tagline: String(row.tagline ?? defaultBranding.tagline),
    primaryColor: String(row.primary_color ?? defaultBranding.primaryColor),
    accentColor: String(row.accent_color ?? defaultBranding.accentColor),
    currency: String(row.currency ?? defaultBranding.currency),
    tablePrefix: String(row.table_prefix ?? defaultBranding.tablePrefix),
  };
}

function mapOrderRow(row: Record<string, unknown>): Order {
  return {
    id: Number(row.id),
    orderCode: String(row.order_code),
    tableNumber: String(row.table_number),
    guestNotes: String(row.guest_notes ?? ""),
    items: parseJsonArray<OrderItemSnapshot>(row.items),
    totalAmount: Number(row.total_amount),
    currency: String(row.currency ?? "USD"),
    status: String(row.status ?? "pending") as OrderStatus,
    isRead: Boolean(row.is_read),
    createdAt:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at ?? new Date().toISOString()),
    updatedAt:
      row.updated_at instanceof Date
        ? row.updated_at.toISOString()
        : String(row.updated_at ?? new Date().toISOString()),
  };
}

// ── Branding CRUD ───────────────────────────────────────────────────────────

export async function getBranding(): Promise<HotelBranding> {
  if (!getDatabaseUrl()) {
    return readLocalStore().branding;
  }

  const sql = await ensureNeonReady();
  const rows = await sql`SELECT * FROM branding_settings WHERE id = 1 LIMIT 1`;
  return rows[0] ? mapBrandingRow(rows[0]) : defaultBranding;
}

export async function updateBranding(patch: Partial<HotelBranding>): Promise<HotelBranding> {
  const current = await getBranding();
  const next: HotelBranding = {
    hotelName: patch.hotelName !== undefined ? patch.hotelName.trim() || current.hotelName : current.hotelName,
    logoUrl: patch.logoUrl !== undefined ? patch.logoUrl.trim() : current.logoUrl,
    tagline: patch.tagline !== undefined ? patch.tagline.trim() || current.tagline : current.tagline,
    primaryColor: patch.primaryColor !== undefined ? patch.primaryColor : current.primaryColor,
    accentColor: patch.accentColor !== undefined ? patch.accentColor : current.accentColor,
    currency: patch.currency !== undefined ? patch.currency : current.currency,
    tablePrefix: patch.tablePrefix !== undefined ? patch.tablePrefix.trim() || "Table" : current.tablePrefix,
  };

  if (!getDatabaseUrl()) {
    const store = readLocalStore();
    store.branding = next;
    writeLocalStore(store);
    return next;
  }

  const sql = await ensureNeonReady();
  const rows = await sql`
    UPDATE branding_settings
    SET
      hotel_name = ${next.hotelName},
      logo_url = ${next.logoUrl},
      tagline = ${next.tagline},
      primary_color = ${next.primaryColor},
      accent_color = ${next.accentColor},
      currency = ${next.currency},
      table_prefix = ${next.tablePrefix},
      updated_at = NOW()
    WHERE id = 1
    RETURNING *
  `;
  return rows[0] ? mapBrandingRow(rows[0]) : next;
}

// ── Menu Items CRUD ─────────────────────────────────────────────────────────

export async function getMenuItems(): Promise<MenuItem[]> {
  if (!getDatabaseUrl()) {
    return [...readLocalStore().menuItems].sort(
      (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)
    );
  }

  const sql = await ensureNeonReady();
  const rows = await sql`SELECT * FROM menu_items ORDER BY sort_order ASC, created_at ASC`;
  return rows.map((r) => mapMenuRow(r));
}

export async function createMenuItem(
  input: Omit<MenuItem, "id"> & { id?: string }
): Promise<MenuItem> {
  const id = input.id?.trim() || `item_${crypto.randomBytes(4).toString("hex")}`;
  const branding = await getBranding();

  const item: MenuItem = {
    id,
    name: input.name.trim(),
    description: (input.description ?? "").trim(),
    price: Number(input.price),
    currency: input.currency || branding.currency || "USD",
    category: input.category,
    imageUrl: (input.imageUrl ?? "").trim(),
    dietaryTags: Array.isArray(input.dietaryTags) ? input.dietaryTags : [],
    isAvailable: input.isAvailable ?? true,
    isFeatured: input.isFeatured ?? false,
    preparationTime: input.preparationTime,
    calories: input.calories,
    sortOrder: input.sortOrder ?? 999,
  };

  if (!getDatabaseUrl()) {
    const store = readLocalStore();
    item.sortOrder = store.menuItems.length;
    store.menuItems.push(item);
    writeLocalStore(store);
    return item;
  }

  const sql = await ensureNeonReady();
  const rows = await sql`
    INSERT INTO menu_items (
      id, name, description, price, currency, category, image_url,
      dietary_tags, is_available, is_featured, preparation_time, calories, sort_order
    ) VALUES (
      ${item.id},
      ${item.name},
      ${item.description},
      ${item.price},
      ${item.currency},
      ${item.category},
      ${item.imageUrl},
      ${JSON.stringify(item.dietaryTags)}::jsonb,
      ${item.isAvailable},
      ${item.isFeatured},
      ${item.preparationTime ?? null},
      ${item.calories ?? null},
      (SELECT COALESCE(MAX(sort_order), -1) + 1 FROM menu_items)
    )
    RETURNING *
  `;
  return mapMenuRow(rows[0]);
}

function mergeMenuItem(current: MenuItem, patch: Partial<MenuItem>): MenuItem {
  return {
    ...current,
    name: patch.name !== undefined ? patch.name.trim() || current.name : current.name,
    description: patch.description !== undefined ? patch.description.trim() : current.description,
    price: patch.price !== undefined ? Number(patch.price) : current.price,
    currency: patch.currency !== undefined ? patch.currency : current.currency,
    category: patch.category !== undefined ? patch.category : current.category,
    imageUrl: patch.imageUrl !== undefined ? patch.imageUrl.trim() : current.imageUrl,
    dietaryTags: patch.dietaryTags !== undefined ? patch.dietaryTags : current.dietaryTags,
    isAvailable: patch.isAvailable !== undefined ? Boolean(patch.isAvailable) : current.isAvailable,
    isFeatured: patch.isFeatured !== undefined ? Boolean(patch.isFeatured) : current.isFeatured,
    preparationTime:
      "preparationTime" in patch ? patch.preparationTime : current.preparationTime,
    calories: "calories" in patch ? patch.calories : current.calories,
    sortOrder: patch.sortOrder !== undefined ? patch.sortOrder : current.sortOrder,
  };
}

export async function updateMenuItem(
  id: string,
  patch: Partial<MenuItem>
): Promise<MenuItem | null> {
  if (!getDatabaseUrl()) {
    const store = readLocalStore();
    const index = store.menuItems.findIndex((i) => i.id === id);
    if (index === -1) return null;
    const updated = mergeMenuItem(store.menuItems[index], patch);
    store.menuItems[index] = updated;
    writeLocalStore(store);
    return updated;
  }

  const sql = await ensureNeonReady();
  const existingRows = await sql`SELECT * FROM menu_items WHERE id = ${id} LIMIT 1`;
  if (!existingRows[0]) return null;
  const next = mergeMenuItem(mapMenuRow(existingRows[0]), patch);

  const rows = await sql`
    UPDATE menu_items
    SET
      name = ${next.name},
      description = ${next.description},
      price = ${next.price},
      currency = ${next.currency},
      category = ${next.category},
      image_url = ${next.imageUrl},
      dietary_tags = ${JSON.stringify(next.dietaryTags)}::jsonb,
      is_available = ${next.isAvailable},
      is_featured = ${next.isFeatured},
      preparation_time = ${next.preparationTime ?? null},
      calories = ${next.calories ?? null},
      sort_order = ${next.sortOrder ?? 0},
      updated_at = NOW()
    WHERE id = ${id}
    RETURNING *
  `;
  return rows[0] ? mapMenuRow(rows[0]) : null;
}

export async function deleteMenuItem(id: string): Promise<boolean> {
  if (!getDatabaseUrl()) {
    const store = readLocalStore();
    const prevLen = store.menuItems.length;
    store.menuItems = store.menuItems.filter((i) => i.id !== id);
    if (store.menuItems.length === prevLen) return false;
    writeLocalStore(store);
    return true;
  }

  const sql = await ensureNeonReady();
  const rows = await sql`DELETE FROM menu_items WHERE id = ${id} RETURNING id`;
  return rows.length > 0;
}

// ── Orders CRUD & Live Notifications ────────────────────────────────────────

export async function getOrders(): Promise<Order[]> {
  if (!getDatabaseUrl()) {
    return [...readLocalStore().orders].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  const sql = await ensureNeonReady();
  const rows = await sql`SELECT * FROM orders ORDER BY created_at DESC LIMIT 100`;
  return rows.map((r) => mapOrderRow(r));
}

export interface CreateOrderInput {
  tableNumber: string;
  guestNotes?: string;
  items: { id: string; quantity: number }[];
}

export async function createOrder(input: CreateOrderInput): Promise<Order> {
  if (!Array.isArray(input.items) || input.items.length === 0) {
    throw new Error("Order must contain at least one item.");
  }

  const [menuList, branding] = await Promise.all([getMenuItems(), getBranding()]);
  const menuMap = new Map(menuList.map((m) => [m.id, m]));

  const snapshotItems: OrderItemSnapshot[] = [];
  let totalAmount = 0;

  for (const entry of input.items) {
    const qty = Math.floor(Number(entry.quantity));
    if (!Number.isFinite(qty) || qty <= 0) continue;
    const item = menuMap.get(entry.id);
    if (!item) {
      throw new Error(`Menu item "${entry.id}" no longer exists.`);
    }
    if (!item.isAvailable) {
      throw new Error(`"${item.name}" is currently unavailable.`);
    }
    snapshotItems.push({
      id: item.id,
      name: item.name,
      price: item.price,
      quantity: qty,
      imageUrl: item.imageUrl,
    });
    totalAmount += item.price * qty;
  }

  if (snapshotItems.length === 0) {
    throw new Error("Order must contain at least one valid item.");
  }

  totalAmount = Math.round(totalAmount * 100) / 100;
  const tableNumber = input.tableNumber.trim() || `${branding.tablePrefix} 1`;
  const guestNotes = (input.guestNotes ?? "").trim().slice(0, 500);
  const orderCode = `ORD-${Date.now().toString(36).slice(-3).toUpperCase()}${crypto
    .randomBytes(2)
    .toString("hex")
    .toUpperCase()}`;
  const currency = branding.currency || "USD";

  if (!getDatabaseUrl()) {
    const store = readLocalStore();
    const now = new Date().toISOString();
    const order: Order = {
      id: store.nextOrderId++,
      orderCode,
      tableNumber,
      guestNotes,
      items: snapshotItems,
      totalAmount,
      currency,
      status: "pending",
      isRead: false,
      createdAt: now,
      updatedAt: now,
    };
    store.orders.unshift(order);
    writeLocalStore(store);
    return order;
  }

  const sql = await ensureNeonReady();
  const rows = await sql`
    INSERT INTO orders (
      order_code, table_number, guest_notes, items, total_amount, currency, status, is_read
    ) VALUES (
      ${orderCode},
      ${tableNumber},
      ${guestNotes},
      ${JSON.stringify(snapshotItems)}::jsonb,
      ${totalAmount},
      ${currency},
      'pending',
      false
    )
    RETURNING *
  `;
  return mapOrderRow(rows[0]);
}

export async function updateOrder(
  id: number,
  patch: { status?: OrderStatus; isRead?: boolean }
): Promise<Order | null> {
  const validStatuses: OrderStatus[] = ["pending", "preparing", "served", "cancelled"];
  if (patch.status && !validStatuses.includes(patch.status)) {
    throw new Error("Invalid order status.");
  }

  if (!getDatabaseUrl()) {
    const store = readLocalStore();
    const idx = store.orders.findIndex((o) => o.id === id);
    if (idx === -1) return null;
    const current = store.orders[idx];
    const updated: Order = {
      ...current,
      status: patch.status ?? current.status,
      isRead: patch.isRead !== undefined ? patch.isRead : current.isRead,
      updatedAt: new Date().toISOString(),
    };
    store.orders[idx] = updated;
    writeLocalStore(store);
    return updated;
  }

  const sql = await ensureNeonReady();
  const existingRows = await sql`SELECT * FROM orders WHERE id = ${id} LIMIT 1`;
  if (!existingRows[0]) return null;
  const current = mapOrderRow(existingRows[0]);

  const nextStatus = patch.status ?? current.status;
  const nextIsRead = patch.isRead !== undefined ? patch.isRead : current.isRead;

  const rows = await sql`
    UPDATE orders
    SET status = ${nextStatus}, is_read = ${nextIsRead}, updated_at = NOW()
    WHERE id = ${id}
    RETURNING *
  `;
  return rows[0] ? mapOrderRow(rows[0]) : null;
}

export async function markAllOrdersRead(): Promise<void> {
  if (!getDatabaseUrl()) {
    const store = readLocalStore();
    store.orders = store.orders.map((o) => ({ ...o, isRead: true }));
    writeLocalStore(store);
    return;
  }

  const sql = await ensureNeonReady();
  await sql`UPDATE orders SET is_read = true WHERE is_read = false`;
}
