-- ============================================================================
-- Hotel Menu SaaS — Neon PostgreSQL Schema
-- ============================================================================
-- NOTE: The application automatically runs `CREATE TABLE IF NOT EXISTS` and
-- seeds the initial menu on first request when DATABASE_URL is configured.
-- You can also execute this script directly in the Neon SQL Editor if desired.
-- ============================================================================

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
);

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
);

CREATE INDEX IF NOT EXISTS idx_menu_items_category ON menu_items (category);
CREATE INDEX IF NOT EXISTS idx_menu_items_sort ON menu_items (sort_order, created_at);

CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  order_code TEXT NOT NULL UNIQUE,
  table_number TEXT NOT NULL,
  guest_notes TEXT NOT NULL DEFAULT '',
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  total_amount NUMERIC(10, 2) NOT NULL CHECK (total_amount >= 0),
  currency TEXT NOT NULL DEFAULT 'USD',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'preparing', 'served', 'cancelled')),
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders (status);
