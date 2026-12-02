/**
 * @file app/menu/page.tsx
 * @description Guest-Facing Mobile Menu — the primary QR code destination.
 *
 *  Layout:
 *   ┌────────────────────────────┐
 *   │   Hotel Header (sticky)    │  logo · hotel name · table number
 *   ├────────────────────────────┤
 *   │   Hero Banner              │  tagline + gold decorative rule
 *   ├────────────────────────────┤
 *   │   Category Tabs (sticky)   │  horizontal scroll tabs
 *   ├────────────────────────────┤
 *   │   Menu Cards Grid          │  1-column on mobile, 2-col on wide mobile
 *   └────────────────────────────┘
 *   [Floating Cart Button]        always visible bottom-right
 */

"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UtensilsCrossed, ShoppingBag, MapPin } from "lucide-react";
import { MenuCard } from "@/components/menu/MenuCard";
import { CategoryTabs } from "@/components/menu/CategoryTabs";
import { CartDrawer } from "@/components/menu/CartDrawer";
import { useCart } from "@/context/CartContext";
import { useBranding } from "@/context/BrandingContext";
import { menuCategories, menuItems } from "@/lib/data";

// ── Simulated table number (from QR code URL param in production) ────────────
const TABLE_NUMBER = 12;

export default function MenuPage() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [isCartOpen, setIsCartOpen]         = useState(false);
  const { totalItems }  = useCart();
  const { branding }    = useBranding();

  // ── Filtered & featured-sorted items ────────────────────────────────────
  const filteredItems = useMemo(() => {
    const base =
      activeCategory === "all"
        ? menuItems
        : menuItems.filter((i) => i.category === activeCategory);

    // Featured items always pinned to top
    return [...base].sort((a, b) => {
      if (a.isFeatured && !b.isFeatured) return -1;
      if (!a.isFeatured && b.isFeatured) return 1;
      return 0;
    });
  }, [activeCategory]);

  // ── Per-category counts for the tab badges ───────────────────────────────
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: menuItems.length };
    menuItems.forEach((item) => {
      counts[item.category] = (counts[item.category] ?? 0) + 1;
    });
    return counts;
  }, []);

  return (
    <div className="min-h-screen bg-brand-ivory">
      {/* ── Max-width wrapper (mobile-first, capped at 430px) ──────────── */}
      <div className="max-w-mobile mx-auto bg-white min-h-screen relative">

        {/* ── Sticky Hotel Header ────────────────────────────────────── */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-brand-ivory-muted px-5 py-4">
          <div className="flex items-center justify-between">
            {/* Logo / Hotel Name */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-brand-charcoal flex items-center justify-center flex-shrink-0">
                <UtensilsCrossed className="w-4.5 h-4.5 text-brand-gold" strokeWidth={1.5} />
              </div>
              <div>
                <h1 className="font-display text-base text-brand-charcoal leading-tight">
                  {branding.hotelName}
                </h1>
                <p className="font-body text-[10px] text-brand-slate tracking-wider uppercase">
                  Fine Dining
                </p>
              </div>
            </div>

            {/* Table number pill */}
            <div className="flex items-center gap-1.5 bg-brand-ivory-dark px-3 py-1.5 rounded-full">
              <MapPin className="w-3 h-3 text-brand-gold" strokeWidth={2} />
              <span className="font-body text-[11px] font-medium text-brand-charcoal">
                {branding.tablePrefix} {TABLE_NUMBER}
              </span>
            </div>
          </div>
        </header>

        {/* ── Hero / Welcome Banner ──────────────────────────────────── */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="px-5 pt-7 pb-5 text-center space-y-3"
        >
          {/* Gold ornament */}
          <div className="flex items-center justify-center gap-3">
            <div className="gold-rule" />
            <span className="text-brand-gold text-lg">✦</span>
            <div className="gold-rule" />
          </div>

          <h2 className="font-display text-2xl text-brand-charcoal leading-tight">
            {branding.tagline}
          </h2>

          <p className="font-body text-xs text-brand-slate leading-relaxed max-w-xs mx-auto">
            Our kitchen uses the finest seasonal ingredients, prepared fresh for your table.
            Please inform your server of any dietary requirements.
          </p>
        </motion.section>

        {/* ── Sticky Category Tabs ───────────────────────────────────── */}
        <div className="sticky top-[73px] z-20 bg-white border-b border-brand-ivory-muted">
          <CategoryTabs
            categories={menuCategories}
            activeCategory={activeCategory}
            onSelect={setActiveCategory}
            counts={categoryCounts}
          />
        </div>

        {/* ── Menu Cards Grid ────────────────────────────────────────── */}
        <main className="px-4 py-5 pb-28">
          {/* Results heading */}
          <div className="flex items-center justify-between mb-4">
            <p className="font-body text-xs text-brand-slate">
              {filteredItems.length === 0
                ? "No items in this category"
                : `${filteredItems.length} ${filteredItems.length === 1 ? "item" : "items"}`}
            </p>
            {activeCategory !== "all" && (
              <button
                onClick={() => setActiveCategory("all")}
                className="font-body text-xs text-brand-gold hover:underline"
              >
                View all
              </button>
            )}
          </div>

          {/* Animated grid */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCategory}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 gap-5 sm:grid-cols-2"
            >
              {filteredItems.map((item, i) => (
                <MenuCard key={item.id} item={item} index={i} />
              ))}
            </motion.div>
          </AnimatePresence>

          {/* Empty state */}
          {filteredItems.length === 0 && (
            <div className="flex flex-col items-center gap-3 py-16 text-brand-slate">
              <p className="font-display text-lg text-brand-charcoal-muted">Coming Soon</p>
              <p className="font-body text-xs">This category will be available shortly.</p>
            </div>
          )}
        </main>

        {/* ── Floating Cart Button ───────────────────────────────────── */}
        <AnimatePresence>
          {totalItems > 0 && (
            <motion.button
              initial={{ y: 80, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 80, opacity: 0 }}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
              onClick={() => setIsCartOpen(true)}
              className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 bg-brand-charcoal text-brand-ivory px-6 py-3.5 rounded-full shadow-2xl hover:bg-brand-charcoal-light transition-colors max-w-[260px] w-[calc(100%-2rem)]"
            >
              <div className="relative">
                <ShoppingBag className="w-5 h-5" strokeWidth={1.5} />
                {/* Item count badge */}
                <motion.span
                  key={totalItems}
                  initial={{ scale: 0.5 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-2 -right-2 w-5 h-5 flex items-center justify-center bg-brand-gold text-brand-charcoal text-[10px] font-body font-bold rounded-full"
                >
                  {totalItems}
                </motion.span>
              </div>
              <span className="font-body font-medium text-sm flex-1 text-center">
                View Order
              </span>
              <span className="font-body text-brand-gold text-sm font-semibold">→</span>
            </motion.button>
          )}
        </AnimatePresence>

        {/* ── Cart Drawer ────────────────────────────────────────────── */}
        <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
      </div>
    </div>
  );
}
