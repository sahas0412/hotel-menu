/**
 * @file lib/data.ts
 * @description Seed / mock data for the Hotel Menu SaaS.
 *              In production, replace these with API calls to your backend / CMS.
 */

import { MenuCategory, MenuItem, HotelBranding } from "@/types";

// ── Hotel Branding ───────────────────────────────────────────────────────────

export const defaultBranding: HotelBranding = {
  hotelName: "The Grand Lumière",
  logoUrl: "",                    // replaced with text logo in the UI if empty
  tagline: "A Culinary Journey Beyond Compare",
  primaryColor: "#C9A96E",        // champagne gold
  accentColor: "#1C1C1E",         // deep charcoal
  currency: "USD",
  tablePrefix: "Table",
};

// ── Menu Categories ──────────────────────────────────────────────────────────

export const menuCategories: MenuCategory[] = [
  { id: "all",         label: "All",           icon: "✦",  sortOrder: 0 },
  { id: "starters",    label: "Starters",      icon: "🥗", sortOrder: 1 },
  { id: "soups",       label: "Soups",         icon: "🍜", sortOrder: 2 },
  { id: "mains",       label: "Mains",         icon: "🍽️", sortOrder: 3 },
  { id: "pasta",       label: "Pasta & Risotto",icon: "🍝", sortOrder: 4 },
  { id: "seafood",     label: "Seafood",       icon: "🦞", sortOrder: 5 },
  { id: "desserts",    label: "Desserts",      icon: "🍮", sortOrder: 6 },
  { id: "cocktails",   label: "Cocktails",     icon: "🍸", sortOrder: 7 },
  { id: "wines",       label: "Wines",         icon: "🍷", sortOrder: 8 },
  { id: "mocktails",   label: "Mocktails",     icon: "🥂", sortOrder: 9 },
];

// ── Menu Items ───────────────────────────────────────────────────────────────

export const menuItems: MenuItem[] = [
  // ── Starters ──────────────────────────────────────────────────────────────
  {
    id: "s1",
    name: "Burrata & Heirloom Tomato",
    description:
      "Creamy Pugliese burrata atop a mosaic of heirloom tomatoes, aged balsamic, Sicilian basil oil & fleur de sel.",
    price: 24,
    currency: "USD",
    category: "starters",
    imageUrl: "https://images.unsplash.com/photo-1551248429-40975aa4de74?w=600&q=80",
    dietaryTags: ["Vegetarian", "Gluten-Free"],
    isAvailable: true,
    isFeatured: true,
    preparationTime: 10,
    calories: 320,
  },
  {
    id: "s2",
    name: "Seared Foie Gras",
    description:
      "Pan-seared duck foie gras, caramelised fig compote, toasted brioche, micro-herb salad & aged Sauternes reduction.",
    price: 48,
    currency: "USD",
    category: "starters",
    imageUrl: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&q=80",
    dietaryTags: ["Chef's Special"],
    isAvailable: true,
    isFeatured: false,
    preparationTime: 15,
    calories: 580,
  },
  {
    id: "s3",
    name: "Wagyu Beef Carpaccio",
    description:
      "Paper-thin A5 Wagyu, Parmesan shavings, wild rocket, truffle vinaigrette & Maldon sea salt.",
    price: 56,
    currency: "USD",
    category: "starters",
    imageUrl: "https://images.unsplash.com/photo-1607116667981-ff148a9fc56a?w=600&q=80",
    dietaryTags: ["Gluten-Free", "Signature"],
    isAvailable: true,
    isFeatured: false,
    preparationTime: 12,
    calories: 410,
  },

  // ── Soups ──────────────────────────────────────────────────────────────────
  {
    id: "sp1",
    name: "French Onion Velouté",
    description:
      "Classic French onion soup enriched with veal stock, gratinéed Gruyère crouton & thyme.",
    price: 18,
    currency: "USD",
    category: "soups",
    imageUrl: "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=600&q=80",
    dietaryTags: ["Vegetarian"],
    isAvailable: true,
    isFeatured: false,
    preparationTime: 8,
    calories: 290,
  },
  {
    id: "sp2",
    name: "Black Truffle Bisque",
    description:
      "Wild mushroom bisque perfumed with black truffle, finished with double cream & chive oil.",
    price: 28,
    currency: "USD",
    category: "soups",
    imageUrl: "https://images.unsplash.com/photo-1616501268979-f6a77a8c8e0e?w=600&q=80",
    dietaryTags: ["Vegetarian", "Gluten-Free", "Chef's Special"],
    isAvailable: true,
    isFeatured: true,
    preparationTime: 10,
    calories: 340,
  },

  // ── Mains ──────────────────────────────────────────────────────────────────
  {
    id: "m1",
    name: "Prime Beef Tenderloin",
    description:
      "28-day dry-aged fillet, Périgueux sauce, pomme purée, roasted bone marrow & seasonal wild mushrooms.",
    price: 92,
    currency: "USD",
    category: "mains",
    imageUrl: "https://images.unsplash.com/photo-1558030006-450675393462?w=600&q=80",
    dietaryTags: ["Gluten-Free", "Signature"],
    isAvailable: true,
    isFeatured: true,
    preparationTime: 25,
    calories: 720,
  },
  {
    id: "m2",
    name: "Roasted Duck à l'Orange",
    description:
      "Confit Magret duck breast, Grand Marnier citrus jus, dauphinoise potato & glazed baby carrots.",
    price: 76,
    currency: "USD",
    category: "mains",
    imageUrl: "https://images.unsplash.com/photo-1600891964092-4316c288032e?w=600&q=80",
    dietaryTags: ["Gluten-Free"],
    isAvailable: true,
    isFeatured: false,
    preparationTime: 28,
    calories: 680,
  },
  {
    id: "m3",
    name: "Garden Morel Wellington",
    description:
      "Wild forest morel & spinach duxelles wrapped in golden puff pastry, truffle jus & asparagus.",
    price: 68,
    currency: "USD",
    category: "mains",
    imageUrl: "https://images.unsplash.com/photo-1543353071-873f17a7a088?w=600&q=80",
    dietaryTags: ["Vegetarian", "Chef's Special"],
    isAvailable: false,   // Out of stock
    isFeatured: false,
    preparationTime: 30,
    calories: 590,
  },

  // ── Pasta & Risotto ────────────────────────────────────────────────────────
  {
    id: "p1",
    name: "Black Truffle Tagliolini",
    description:
      "Hand-rolled egg pasta, Périgord black truffle, 36-month Parmigiano Reggiano & cultured butter.",
    price: 54,
    currency: "USD",
    category: "pasta",
    imageUrl: "https://images.unsplash.com/photo-1551183053-bf91798d792b?w=600&q=80",
    dietaryTags: ["Vegetarian", "Signature"],
    isAvailable: true,
    isFeatured: true,
    preparationTime: 18,
    calories: 620,
  },
  {
    id: "p2",
    name: "Lobster Risotto",
    description:
      "Carnaroli rice, live Scottish lobster, saffron bisque, mascarpone & micro basil.",
    price: 72,
    currency: "USD",
    category: "pasta",
    imageUrl: "https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=600&q=80",
    dietaryTags: ["Gluten-Free", "Chef's Special"],
    isAvailable: true,
    isFeatured: false,
    preparationTime: 22,
    calories: 710,
  },

  // ── Seafood ────────────────────────────────────────────────────────────────
  {
    id: "sf1",
    name: "Dover Sole Meunière",
    description:
      "Whole Dover sole, brown butter, fresh lemon, capers & flat-leaf parsley. Served tableside.",
    price: 88,
    currency: "USD",
    category: "seafood",
    imageUrl: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=600&q=80",
    dietaryTags: ["Gluten-Free", "Signature"],
    isAvailable: true,
    isFeatured: true,
    preparationTime: 20,
    calories: 540,
  },
  {
    id: "sf2",
    name: "King Crab Thermidor",
    description:
      "Wild Alaskan king crab legs, classic thermidor sauce, gruyère gratin & saffron rice.",
    price: 148,
    currency: "USD",
    category: "seafood",
    imageUrl: "https://images.unsplash.com/photo-1559410545-0bdcd187e0a6?w=600&q=80",
    dietaryTags: ["Gluten-Free", "Chef's Special"],
    isAvailable: true,
    isFeatured: false,
    preparationTime: 25,
    calories: 870,
  },

  // ── Desserts ───────────────────────────────────────────────────────────────
  {
    id: "d1",
    name: "Grand Soufflé au Chocolat",
    description:
      "Valrhona 72% dark chocolate soufflé, Tahitian vanilla crème anglaise. Please allow 20 minutes.",
    price: 22,
    currency: "USD",
    category: "desserts",
    imageUrl: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600&q=80",
    dietaryTags: ["Vegetarian", "Signature"],
    isAvailable: true,
    isFeatured: true,
    preparationTime: 20,
    calories: 450,
  },
  {
    id: "d2",
    name: "Mille-Feuille Royale",
    description:
      "Caramelised puff pastry, Diplomat cream, fresh raspberries & gold leaf.",
    price: 18,
    currency: "USD",
    category: "desserts",
    imageUrl: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=600&q=80",
    dietaryTags: ["Vegetarian"],
    isAvailable: true,
    isFeatured: false,
    preparationTime: 8,
    calories: 520,
  },

  // ── Cocktails ──────────────────────────────────────────────────────────────
  {
    id: "c1",
    name: "The Golden Lumière",
    description:
      "Beluga Gold vodka, champagne, St. Germain elderflower, yuzu & 24k gold flakes. Our signature.",
    price: 34,
    currency: "USD",
    category: "cocktails",
    imageUrl: "https://images.unsplash.com/photo-1541546006-579edbe73f8d?w=600&q=80",
    dietaryTags: ["Signature", "Vegan"],
    isAvailable: true,
    isFeatured: true,
    preparationTime: 5,
  },
  {
    id: "c2",
    name: "Black Rose Negroni",
    description:
      "Monkey 47 gin, Campari, Punt e Mes, activated charcoal, dehydrated rose & orange essence.",
    price: 26,
    currency: "USD",
    category: "cocktails",
    imageUrl: "https://images.unsplash.com/photo-1560508179-b2c9a3f8e92b?w=600&q=80",
    dietaryTags: ["Vegan"],
    isAvailable: true,
    isFeatured: false,
    preparationTime: 5,
  },
  {
    id: "c3",
    name: "Truffle Old Fashioned",
    description:
      "Pappy Van Winkle bourbon, Demerara, truffle-infused bitters & smoked rosewood.",
    price: 42,
    currency: "USD",
    category: "cocktails",
    imageUrl: "https://images.unsplash.com/photo-1527761939622-933df44fbc11?w=600&q=80",
    dietaryTags: ["Chef's Special"],
    isAvailable: true,
    isFeatured: false,
    preparationTime: 6,
  },

  // ── Wines ──────────────────────────────────────────────────────────────────
  {
    id: "w1",
    name: "Château Margaux 2018",
    description:
      "Pauillac, Bordeaux. Cassis, cedar, violet & graphite. Extraordinary depth & longevity. 98pts WS.",
    price: 680,
    currency: "USD",
    category: "wines",
    imageUrl: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=600&q=80",
    dietaryTags: ["Vegan"],
    isAvailable: true,
    isFeatured: true,
    preparationTime: 3,
  },
  {
    id: "w2",
    name: "Cristal Rosé 2014",
    description:
      "Louis Roederer, Champagne. Pinot Noir & Pinot Meunier. Strawberry, brioche, cream & minerality.",
    price: 880,
    currency: "USD",
    category: "wines",
    imageUrl: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80",
    dietaryTags: ["Vegan"],
    isAvailable: true,
    isFeatured: false,
    preparationTime: 3,
  },

  // ── Mocktails ─────────────────────────────────────────────────────────────
  {
    id: "mk1",
    name: "Blossom Garden",
    description:
      "Rose water, lychee, hibiscus, cucumber, fresh mint & premium sparkling water.",
    price: 14,
    currency: "USD",
    category: "mocktails",
    imageUrl: "https://images.unsplash.com/photo-1546171753-97d7676e4602?w=600&q=80",
    dietaryTags: ["Vegan", "Gluten-Free"],
    isAvailable: true,
    isFeatured: false,
    preparationTime: 4,
    calories: 120,
  },
  {
    id: "mk2",
    name: "Yuzu Sunrise",
    description:
      "Cold-pressed yuzu, mango, turmeric, ginger, passion fruit & activated charcoal spiral.",
    price: 16,
    currency: "USD",
    category: "mocktails",
    imageUrl: "https://images.unsplash.com/photo-1613478223719-2ab802602423?w=600&q=80",
    dietaryTags: ["Vegan", "Gluten-Free", "Signature"],
    isAvailable: true,
    isFeatured: true,
    preparationTime: 4,
    calories: 140,
  },
];
