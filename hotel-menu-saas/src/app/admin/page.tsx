/**
 * @file app/admin/page.tsx
 * @description Admin Dashboard — Desktop-optimized management interface.
 *
 *  Layout:
 *   ┌──────────────┬─────────────────────────────────────────────────┐
 *   │  Sidebar     │  Top Bar (breadcrumb + QR preview link)         │
 *   │  (fixed)     ├─────────────────────────────────────────────────┤
 *   │              │  Stats Row                                       │
 *   │              ├─────────────────────────────────────────────────┤
 *   │              │  View Content (Menu Items | Branding | etc.)    │
 *   └──────────────┴─────────────────────────────────────────────────┘
 */

"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ExternalLink, Filter } from "lucide-react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { StatsBar } from "@/components/admin/StatsBar";
import { MenuItemRow } from "@/components/admin/MenuItemRow";
import { BrandingPanel } from "@/components/admin/BrandingPanel";
import { AdminView, MenuItem } from "@/types";
import { menuItems as seedItems, menuCategories } from "@/lib/data";

export default function AdminPage() {
  // ── View state ──────────────────────────────────────────────────────
  const [activeView, setActiveView]   = useState<AdminView>("menu");

  // ── Menu item state (local, in-memory) ──────────────────────────────
  const [items, setItems]             = useState<MenuItem[]>(seedItems);
  const [search, setSearch]           = useState("");
  const [categoryFilter, setFilter]   = useState("all");

  // ── CRUD helpers ─────────────────────────────────────────────────────
  const toggleAvailability = (id: string) =>
    setItems((prev) =>
      prev.map((item) => item.id === id ? { ...item, isAvailable: !item.isAvailable } : item)
    );

  const updatePrice = (id: string, price: number) =>
    setItems((prev) =>
      prev.map((item) => item.id === id ? { ...item, price } : item)
    );

  const toggleFeatured = (id: string) =>
    setItems((prev) =>
      prev.map((item) => item.id === id ? { ...item, isFeatured: !item.isFeatured } : item)
    );

  // ── Filtered & searched items ────────────────────────────────────────
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch =
        search === "" ||
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.category.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        categoryFilter === "all" || item.category === categoryFilter;

      return matchesSearch && matchesCategory;
    });
  }, [items, search, categoryFilter]);

  // ── Computed stats ───────────────────────────────────────────────────
  const stats = useMemo(() => ({
    totalItems:     items.length,
    availableItems: items.filter((i) => i.isAvailable).length,
    outOfStock:     items.filter((i) => !i.isAvailable).length,
    categories:     menuCategories.filter((c) => c.id !== "all").length,
  }), [items]);

  // ── View titles ──────────────────────────────────────────────────────
  const viewTitles: Record<AdminView, { title: string; subtitle: string }> = {
    menu:       { title: "Menu Management",  subtitle: "Edit items, prices, and availability in real time" },
    categories: { title: "Categories",       subtitle: "Manage menu category ordering and visibility" },
    branding:   { title: "White-Label Settings", subtitle: "Customise your hotel's brand across the guest menu" },
    analytics:  { title: "Analytics",        subtitle: "View guest engagement and order metrics" },
  };

  return (
    <div className="flex min-h-screen bg-brand-ivory font-body">
      {/* ── Sidebar ───────────────────────────────────────────────── */}
      <AdminSidebar activeView={activeView} onNavigate={setActiveView} />

      {/* ── Main Content Area ─────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* ── Top Bar ───────────────────────────────────────────── */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-brand-ivory-muted px-7 py-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-xl text-brand-charcoal leading-tight">
                {viewTitles[activeView].title}
              </h1>
              <p className="font-body text-xs text-brand-slate mt-0.5">
                {viewTitles[activeView].subtitle}
              </p>
            </div>

            {/* Preview menu link */}
            <Link
              href="/menu"
              target="_blank"
              className="flex items-center gap-2 text-xs font-body font-medium text-brand-gold hover:text-brand-gold-dark border border-brand-gold/30 hover:border-brand-gold/60 px-3.5 py-2 rounded-lg transition-all"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Preview Guest Menu
            </Link>
          </div>
        </header>

        {/* ── Page Content ──────────────────────────────────────── */}
        <main className="flex-1 px-7 py-6 space-y-6 overflow-y-auto scrollbar-elegant">

          {/* Stats Row (always visible) */}
          <StatsBar stats={stats} />

          {/* ── View-specific content ─────────────────────────── */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >

              {/* ── Menu Items View ─────────────────────────────── */}
              {activeView === "menu" && (
                <div className="space-y-4">
                  {/* Toolbar */}
                  <div className="flex items-center gap-3 flex-wrap">
                    {/* Search */}
                    <div className="relative flex-1 min-w-[200px] max-w-xs">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-slate" />
                      <input
                        type="text"
                        placeholder="Search items..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-9 pr-4 py-2.5 text-sm font-body border border-brand-ivory-muted rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-brand-gold/40 focus:border-brand-gold transition-all"
                      />
                    </div>

                    {/* Category filter */}
                    <div className="flex items-center gap-2">
                      <Filter className="w-3.5 h-3.5 text-brand-slate" />
                      <select
                        value={categoryFilter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="text-sm font-body border border-brand-ivory-muted rounded-lg px-3 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-brand-gold/40 focus:border-brand-gold transition-all text-brand-charcoal"
                      >
                        <option value="all">All Categories</option>
                        {menuCategories.filter((c) => c.id !== "all").map((c) => (
                          <option key={c.id} value={c.id}>{c.label}</option>
                        ))}
                      </select>
                    </div>

                    <span className="font-body text-xs text-brand-slate ml-auto">
                      Showing {filteredItems.length} of {items.length} items
                    </span>
                  </div>

                  {/* Table */}
                  <div className="bg-white rounded-2xl border border-brand-ivory-muted shadow-card overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-brand-ivory-muted bg-brand-ivory/50">
                            {["Item", "Category", "Dietary", "Price", "Status"].map((h) => (
                              <th
                                key={h}
                                className="px-4 py-3 text-left text-[11px] font-body font-semibold text-brand-slate uppercase tracking-wider"
                              >
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {filteredItems.map((item, i) => (
                            <MenuItemRow
                              key={item.id}
                              item={item}
                              index={i}
                              onToggleAvailability={toggleAvailability}
                              onUpdatePrice={updatePrice}
                              onToggleFeatured={toggleFeatured}
                            />
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {filteredItems.length === 0 && (
                      <div className="py-16 text-center">
                        <p className="font-display text-lg text-brand-charcoal-muted">No items found</p>
                        <p className="font-body text-sm text-brand-slate mt-1">
                          Try adjusting your search or filter.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ── White-Label Branding View ───────────────────── */}
              {activeView === "branding" && <BrandingPanel />}

              {/* ── Categories View (placeholder) ───────────────── */}
              {activeView === "categories" && (
                <div className="bg-white rounded-2xl border border-brand-ivory-muted shadow-card p-8">
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                    {menuCategories.filter((c) => c.id !== "all").map((cat, i) => {
                      const count = items.filter((item) => item.category === cat.id).length;
                      return (
                        <motion.div
                          key={cat.id}
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: i * 0.05 }}
                          className="flex flex-col items-center gap-2 p-5 bg-brand-ivory rounded-xl border border-brand-ivory-muted hover:border-brand-gold/30 hover:bg-brand-gold/5 transition-all cursor-pointer group"
                        >
                          <span className="text-3xl">{cat.icon}</span>
                          <p className="font-body font-medium text-sm text-brand-charcoal text-center">
                            {cat.label}
                          </p>
                          <span className="font-body text-xs text-brand-slate bg-white px-2.5 py-1 rounded-full border border-brand-ivory-muted">
                            {count} items
                          </span>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ── Analytics Placeholder ───────────────────────── */}
              {activeView === "analytics" && (
                <div className="bg-white rounded-2xl border border-brand-ivory-muted shadow-card p-12 flex flex-col items-center gap-4 text-center">
                  <div className="w-16 h-16 rounded-full bg-brand-ivory-dark flex items-center justify-center">
                    <span className="text-2xl">📊</span>
                  </div>
                  <h3 className="font-display text-xl text-brand-charcoal">Analytics Coming Soon</h3>
                  <p className="font-body text-sm text-brand-slate max-w-sm">
                    Guest menu views, top-ordered dishes, peak hours, and revenue metrics will appear here.
                  </p>
                </div>
              )}

            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
