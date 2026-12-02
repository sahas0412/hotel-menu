/**
 * @file components/menu/GuestMenuView.tsx
 * @description Guest-Facing Mobile Menu — pure customer experience (QR code destination).
 *              Reads live menu & branding from Neon PostgreSQL and reads `?table=...`
 *              from the scanned QR code URL. Contains zero links to the Admin Portal.
 */

"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { UtensilsCrossed, ShoppingBag, MapPin } from "lucide-react";
import { MenuCard } from "@/components/menu/MenuCard";
import { CategoryTabs } from "@/components/menu/CategoryTabs";
import { CartDrawer } from "@/components/menu/CartDrawer";
import { useCart } from "@/context/CartContext";
import { useBranding } from "@/context/BrandingContext";
import { menuCategories } from "@/lib/data";
import { HotelBranding, MenuItem } from "@/types";

interface GuestMenuViewProps {
  initialItems: MenuItem[];
  initialBranding?: HotelBranding;
}

export function GuestMenuView({ initialItems, initialBranding }: GuestMenuViewProps) {
  const searchParams = useSearchParams();
  const tableParam = searchParams.get("table")?.trim() || "";

  const [items, setItems] = useState<MenuItem[]>(initialItems);
  const [activeCategory, setActiveCategory] = useState("all");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const { totalItems } = useCart();
  const { branding: contextBranding, refreshBranding } = useBranding();

  // Prefer fresh context branding once fetched, fallback to SSR initialBranding
  const branding = contextBranding || initialBranding;
  const primary = branding.primaryColor || "#C9A96E";

  const refreshMenu = useCallback(async () => {
    try {
      const res = await fetch("/api/menu", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data?.items)) {
        setItems(data.items);
      }
    } catch {
      // Keep current items silently if offline
    }
  }, []);

  // Keep guest menu synced with admin panel edits in real time
  useEffect(() => {
    const syncAll = () => {
      refreshMenu();
      refreshBranding();
    };

    const interval = setInterval(syncAll, 15000);
    window.addEventListener("focus", syncAll);
    const onVisibility = () => {
      if (document.visibilityState === "visible") syncAll();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", syncAll);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [refreshMenu, refreshBranding]);

  useEffect(() => {
    setLogoError(false);
    if (branding?.hotelName) {
      document.title = `${branding.hotelName} — Digital Menu`;
    }
  }, [branding?.logoUrl, branding?.hotelName]);

  const filteredItems = useMemo(() => {
    const base =
      activeCategory === "all"
        ? items
        : items.filter((i) => i.category === activeCategory);

    return [...base].sort((a, b) => {
      if (a.isFeatured && !b.isFeatured) return -1;
      if (!a.isFeatured && b.isFeatured) return 1;
      return 0;
    });
  }, [items, activeCategory]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: items.length };
    items.forEach((item) => {
      counts[item.category] = (counts[item.category] ?? 0) + 1;
    });
    return counts;
  }, [items]);

  const tableLabel = tableParam
    ? `${branding.tablePrefix} ${tableParam}`
    : "Dine-In";

  return (
    <div className="min-h-screen bg-brand-ivory">
      <div className="max-w-mobile mx-auto bg-white min-h-screen relative">
        {/* ── Sticky Hotel Header ────────────────────────────────────── */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-brand-ivory-muted px-5 py-4">
          <div className="flex items-center justify-between gap-2">
            {/* Logo / Hotel Name */}
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-brand-charcoal flex items-center justify-center flex-shrink-0 overflow-hidden border border-brand-ivory-muted">
                {branding.logoUrl && !logoError ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={branding.logoUrl}
                    alt={branding.hotelName}
                    className="w-full h-full object-cover"
                    onError={() => setLogoError(true)}
                  />
                ) : (
                  <UtensilsCrossed
                    className="w-4.5 h-4.5"
                    style={{ color: primary }}
                    strokeWidth={1.5}
                  />
                )}
              </div>
              <div className="min-w-0">
                <h1 className="font-display text-base text-brand-charcoal leading-tight truncate">
                  {branding.hotelName}
                </h1>
                <p className="font-body text-[10px] text-brand-slate tracking-wider uppercase">
                  Fine Dining
                </p>
              </div>
            </div>

            {/* Table number pill */}
            <div className="flex items-center gap-1.5 bg-brand-ivory-dark px-3 py-1.5 rounded-full shrink-0">
              <MapPin className="w-3 h-3" style={{ color: primary }} strokeWidth={2} />
              <span className="font-body text-[11px] font-medium text-brand-charcoal">
                {tableLabel}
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
          <div className="flex items-center justify-center gap-3">
            <div
              className="h-px w-12"
              style={{
                background: `linear-gradient(to right, transparent, ${primary})`,
              }}
            />
            <span className="text-lg" style={{ color: primary }}>
              ✦
            </span>
            <div
              className="h-px w-12"
              style={{
                background: `linear-gradient(to left, transparent, ${primary})`,
              }}
            />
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
          <div className="flex items-center justify-between mb-4">
            <p className="font-body text-xs text-brand-slate">
              {filteredItems.length === 0
                ? "No items in this category"
                : `${filteredItems.length} ${filteredItems.length === 1 ? "item" : "items"}`}
            </p>
            {activeCategory !== "all" && (
              <button
                onClick={() => setActiveCategory("all")}
                className="font-body text-xs hover:underline"
                style={{ color: primary }}
              >
                View all
              </button>
            )}
          </div>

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
                <motion.span
                  key={totalItems}
                  initial={{ scale: 0.5 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-2 -right-2 w-5 h-5 flex items-center justify-center text-brand-charcoal text-[10px] font-body font-bold rounded-full"
                  style={{ backgroundColor: primary }}
                >
                  {totalItems}
                </motion.span>
              </div>
              <span className="font-body font-medium text-sm flex-1 text-center">
                View Order
              </span>
              <span className="font-body text-sm font-semibold" style={{ color: primary }}>
                →
              </span>
            </motion.button>
          )}
        </AnimatePresence>

        {/* ── Cart Drawer ────────────────────────────────────────────── */}
        <CartDrawer
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          initialTable={tableParam || undefined}
        />
      </div>
    </div>
  );
}
