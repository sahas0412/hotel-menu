/**
 * @file app/admin/page.tsx
 * @description Protected Management Panel — Desktop-optimized interface for F&B managers.
 *              Features:
 *               - Password authentication gate (keeps guests out of /admin)
 *               - Live Orders section with 4-second polling, sound chime, & toast alerts
 *               - Full Menu CRUD: prices, food photos (URL or upload), stock toggles, add/delete
 *               - Dedicated QR & Menu Links section to generate table QR codes
 *               - White-Label Branding & Live Analytics backed by Neon PostgreSQL
 */

"use client";

import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  ExternalLink,
  Filter,
  Plus,
  Copy,
  Check,
  QrCode,
  BellRing,
  Volume2,
  VolumeX,
  Database,
  ShieldAlert,
  TrendingUp,
  DollarSign,
  ShoppingBag,
} from "lucide-react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { StatsBar } from "@/components/admin/StatsBar";
import { MenuItemRow } from "@/components/admin/MenuItemRow";
import { MenuItemModal } from "@/components/admin/MenuItemModal";
import { BrandingPanel } from "@/components/admin/BrandingPanel";
import { OrdersPanel } from "@/components/admin/OrdersPanel";
import { QrLinksPanel } from "@/components/admin/QrLinksPanel";
import { AdminLoginGate } from "@/components/admin/AdminLoginGate";
import { Button } from "@/components/ui/Button";
import { AdminView, MenuItem, Order, OrderStatus } from "@/types";
import { menuCategories } from "@/lib/data";
import { formatPrice, cn } from "@/lib/utils";
import { useBranding } from "@/context/BrandingContext";

function playChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes = [587.33, 880]; // D5 -> A5 gentle hospitality chime
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);
      gain.gain.setValueAtTime(0.001, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.14 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.5);
    });
  } catch {
    // Ignore autoplay restriction errors before user interaction
  }
}

export default function AdminPage() {
  const { branding, refreshBranding } = useBranding();

  // ── Auth & environment state ────────────────────────────────────────────
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [storageMode, setStorageMode] = useState<"neon" | "local-fallback">("local-fallback");
  const [usingDefaultPassword, setUsingDefaultPassword] = useState(false);

  // ── View & filter state ─────────────────────────────────────────────────
  const [activeView, setActiveView] = useState<AdminView>("orders");
  const [items, setItems] = useState<MenuItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setFilter] = useState("all");
  const [actionError, setActionError] = useState<string | null>(null);

  // ── Modal & alert state ─────────────────────────────────────────────────
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [copiedMenuLink, setCopiedMenuLink] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [newOrderToast, setNewOrderToast] = useState<Order | null>(null);

  const knownOrderIdsRef = useRef<Set<number> | null>(null);

  // ── Session check ───────────────────────────────────────────────────────
  const checkSession = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/session", { cache: "no-store" });
      const data = await res.json();
      setAuthenticated(Boolean(data?.authenticated));
      if (data?.storageMode) setStorageMode(data.storageMode);
      setUsingDefaultPassword(Boolean(data?.usingDefaultPassword));
    } catch {
      setAuthenticated(false);
    } finally {
      setAuthChecked(true);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  // ── Data loaders ────────────────────────────────────────────────────────
  const fetchMenu = useCallback(async () => {
    try {
      const res = await fetch("/api/menu", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data?.items)) {
        setItems(data.items);
      }
    } catch {
      // Ignore transient network errors
    }
  }, []);

  const fetchOrders = useCallback(async () => {
    try {
      const res = await fetch("/api/orders", { cache: "no-store" });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      if (!res.ok) return;
      const data = await res.json();
      if (!Array.isArray(data?.orders)) return;

      const incoming: Order[] = data.orders;
      setOrders(incoming);

      if (knownOrderIdsRef.current === null) {
        knownOrderIdsRef.current = new Set(incoming.map((o) => o.id));
      } else {
        const fresh = incoming.filter((o) => !knownOrderIdsRef.current!.has(o.id));
        if (fresh.length > 0) {
          fresh.forEach((o) => knownOrderIdsRef.current!.add(o.id));
          const latest = fresh[0];
          setNewOrderToast(latest);

          if (soundEnabled) {
            playChime();
          }

          if (
            typeof window !== "undefined" &&
            "Notification" in window &&
            Notification.permission === "granted"
          ) {
            new Notification(`New Order #${latest.orderCode}`, {
              body: `${latest.tableNumber} · ${formatPrice(
                latest.totalAmount,
                latest.currency
              )}`,
            });
          }
        }
      }
    } catch {
      // Ignore transient polling errors
    }
  }, [soundEnabled]);

  useEffect(() => {
    if (!authenticated) return;
    fetchMenu();
    fetchOrders();
    refreshBranding();

    const interval = setInterval(() => {
      fetchOrders();
    }, 4000);

    return () => clearInterval(interval);
  }, [authenticated, fetchMenu, fetchOrders, refreshBranding]);

  // ── Menu CRUD handlers (persisted via API -> Neon) ──────────────────────
  const patchMenuItem = async (id: string, patch: Partial<MenuItem>) => {
    setActionError(null);
    const res = await fetch(`/api/menu/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (!res.ok) {
      setActionError(data?.error || "Failed to update menu item.");
      return;
    }
    if (data?.item) {
      setItems((prev) => prev.map((item) => (item.id === id ? data.item : item)));
    }
  };

  const toggleAvailability = (id: string) => {
    const target = items.find((i) => i.id === id);
    if (!target) return;
    patchMenuItem(id, { isAvailable: !target.isAvailable });
  };

  const updatePrice = (id: string, price: number) => {
    patchMenuItem(id, { price });
  };

  const toggleFeatured = (id: string) => {
    const target = items.find((i) => i.id === id);
    if (!target) return;
    patchMenuItem(id, { isFeatured: !target.isFeatured });
  };

  const handleSaveModal = async (
    payload: Omit<MenuItem, "id">,
    existingId?: string
  ) => {
    if (existingId) {
      const res = await fetch(`/api/menu/${existingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to update item.");
      if (data?.item) {
        setItems((prev) =>
          prev.map((item) => (item.id === existingId ? data.item : item))
        );
      }
    } else {
      const res = await fetch("/api/menu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to add item.");
      if (data?.item) {
        setItems((prev) => [...prev, data.item]);
      }
    }
  };

  const handleDeleteItem = async (id: string) => {
    setActionError(null);
    const res = await fetch(`/api/menu/${id}`, { method: "DELETE" });
    if (!res.ok) {
      setActionError("Failed to delete menu item.");
      return;
    }
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  // ── Order handlers ──────────────────────────────────────────────────────
  const handleUpdateOrderStatus = async (id: number, status: OrderStatus) => {
    const res = await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, isRead: true }),
    });
    const data = await res.json();
    if (res.ok && data?.order) {
      setOrders((prev) => prev.map((o) => (o.id === id ? data.order : o)));
    }
  };

  const handleMarkAllOrdersRead = async () => {
    const res = await fetch("/api/orders", { method: "PATCH" });
    if (res.ok) {
      setOrders((prev) => prev.map((o) => ({ ...o, isRead: true })));
    }
  };

  // ── Auth & top-bar helpers ──────────────────────────────────────────────
  const handleSignOut = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    knownOrderIdsRef.current = null;
    setAuthenticated(false);
  };

  const copyGuestMenuLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/menu`);
      setCopiedMenuLink(true);
      setTimeout(() => setCopiedMenuLink(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const enableDesktopNotifications = () => {
    if (typeof window !== "undefined" && "Notification" in window) {
      Notification.requestPermission();
    }
  };

  // ── Computed lists & stats ──────────────────────────────────────────────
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

  const unreadOrdersCount = useMemo(
    () => orders.filter((o) => !o.isRead).length,
    [orders]
  );

  const pendingOrdersCount = useMemo(
    () => orders.filter((o) => o.status === "pending" || o.status === "preparing").length,
    [orders]
  );

  const stats = useMemo(
    () => ({
      totalItems: items.length,
      availableItems: items.filter((i) => i.isAvailable).length,
      outOfStock: items.filter((i) => !i.isAvailable).length,
      categories: menuCategories.filter((c) => c.id !== "all").length,
      pendingOrders: pendingOrdersCount,
      totalOrders: orders.length,
    }),
    [items, pendingOrdersCount, orders.length]
  );

  const analyticsSummary = useMemo(() => {
    const activeOrders = orders.filter((o) => o.status !== "cancelled");
    const revenue = activeOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const avgOrder = activeOrders.length > 0 ? revenue / activeOrders.length : 0;

    const dishCounts = new Map<string, { name: string; qty: number; revenue: number }>();
    activeOrders.forEach((order) => {
      order.items.forEach((entry) => {
        const prev = dishCounts.get(entry.name) ?? {
          name: entry.name,
          qty: 0,
          revenue: 0,
        };
        prev.qty += entry.quantity;
        prev.revenue += entry.price * entry.quantity;
        dishCounts.set(entry.name, prev);
      });
    });

    const topDishes = Array.from(dishCounts.values())
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);

    return {
      totalOrders: orders.length,
      activeOrderCount: activeOrders.length,
      revenue,
      avgOrder,
      topDishes,
    };
  }, [orders]);

  const viewTitles: Record<AdminView, { title: string; subtitle: string }> = {
    orders: {
      title: "Live Orders & Notifications",
      subtitle: "Incoming guest orders arrive automatically with real-time alerts",
    },
    menu: {
      title: "Menu Management",
      subtitle: "Edit prices, change food photos, toggle stock, or add new dishes",
    },
    categories: {
      title: "Categories",
      subtitle: "Click any category to filter and edit its dishes",
    },
    qr: {
      title: "QR & Menu Links",
      subtitle: "Copy your separate customer menu link or print QR codes for tables",
    },
    branding: {
      title: "White-Label Settings",
      subtitle: "Customise your hotel logo, theme colour, currency, and tagline",
    },
    analytics: {
      title: "Order Analytics",
      subtitle: "Live order performance and popular dishes across your venue",
    },
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-brand-charcoal flex items-center justify-center text-brand-gold font-body text-sm">
        Verifying management session...
      </div>
    );
  }

  if (!authenticated) {
    return <AdminLoginGate onSuccess={checkSession} />;
  }

  return (
    <div className="flex min-h-screen bg-brand-ivory font-body">
      {/* ── Sidebar ───────────────────────────────────────────────── */}
      <AdminSidebar
        activeView={activeView}
        onNavigate={setActiveView}
        unreadOrdersCount={unreadOrdersCount}
        pendingOrdersCount={pendingOrdersCount}
        onSignOut={handleSignOut}
      />

      {/* ── Main Content Area ─────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* ── Top Bar ───────────────────────────────────────────── */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-brand-ivory-muted px-7 py-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-xl text-brand-charcoal leading-tight">
                {viewTitles[activeView].title}
              </h1>
              <p className="font-body text-xs text-brand-slate mt-0.5">
                {viewTitles[activeView].subtitle}
              </p>
            </div>

            {/* Menu Bar Actions: Alerts, QR Shortcut, Copy Menu Link, Open Guest Menu */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSoundEnabled((prev) => !prev);
                  enableDesktopNotifications();
                }}
                className={cn(
                  "flex items-center gap-1.5 text-xs font-body font-medium px-3 py-2 rounded-lg border transition-all",
                  soundEnabled
                    ? "bg-brand-ivory text-brand-charcoal border-brand-ivory-muted"
                    : "bg-white text-brand-slate border-brand-ivory-muted"
                )}
                title="Toggle chime & desktop order alerts"
              >
                {soundEnabled ? (
                  <Volume2 className="w-3.5 h-3.5 text-brand-gold-dark" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5" />
                )}
                {soundEnabled ? "Alerts On" : "Muted"}
              </button>

              {unreadOrdersCount > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveView("orders")}
                  className="flex items-center gap-1.5 text-xs font-body font-semibold bg-red-600 text-white px-3 py-2 rounded-lg shadow-sm hover:bg-red-700 transition-colors animate-pulse"
                >
                  <BellRing className="w-3.5 h-3.5" />
                  {unreadOrdersCount} New {unreadOrdersCount === 1 ? "Order" : "Orders"}
                </button>
              )}

              <button
                type="button"
                onClick={copyGuestMenuLink}
                className="flex items-center gap-1.5 text-xs font-body font-medium text-brand-charcoal bg-brand-ivory hover:bg-brand-ivory-dark border border-brand-ivory-muted px-3 py-2 rounded-lg transition-all"
              >
                {copiedMenuLink ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    Menu Link Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-brand-gold-dark" />
                    Copy Menu Link
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveView("qr")}
                className="flex items-center gap-1.5 text-xs font-body font-medium text-brand-charcoal bg-brand-ivory hover:bg-brand-ivory-dark border border-brand-ivory-muted px-3 py-2 rounded-lg transition-all"
              >
                <QrCode className="w-3.5 h-3.5 text-brand-gold-dark" />
                Table QR
              </button>

              <Link
                href="/menu"
                target="_blank"
                className="flex items-center gap-2 text-xs font-body font-medium text-brand-gold bg-brand-charcoal hover:bg-brand-charcoal-light px-3.5 py-2 rounded-lg transition-all"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Open Guest Menu
              </Link>
            </div>
          </div>
        </header>

        {/* ── Page Content ──────────────────────────────────────── */}
        <main className="flex-1 px-7 py-6 space-y-6 overflow-y-auto scrollbar-elegant">
          {/* Environment Notices */}
          {(storageMode === "local-fallback" || usingDefaultPassword) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {storageMode === "local-fallback" && (
                <div className="flex items-start gap-2.5 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs font-body text-amber-900">
                  <Database className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Local Dev Storage Active</p>
                    <p className="text-amber-800 mt-0.5">
                      Add <code className="bg-amber-100 px-1 rounded">DATABASE_URL</code> from
                      Neon in <code className="bg-amber-100 px-1 rounded">.env.local</code> and
                      Vercel Environment Variables before production deployment.
                    </p>
                  </div>
                </div>
              )}

              {usingDefaultPassword && (
                <div className="flex items-start gap-2.5 bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 text-xs font-body text-blue-900">
                  <ShieldAlert className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Default Admin Password Active</p>
                    <p className="text-blue-800 mt-0.5">
                      Set <code className="bg-blue-100 px-1 rounded">ADMIN_PASSWORD</code> in
                      your Vercel &amp; local environment variables to secure your portal.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {actionError && (
            <div className="text-xs font-body text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
              {actionError}
            </div>
          )}

          {/* Stats Row */}
          <StatsBar stats={stats} />

          {/* ── View-specific content ─────────────────────────── */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {/* ── Live Orders View ─────────────────────────────── */}
              {activeView === "orders" && (
                <OrdersPanel
                  orders={orders}
                  onUpdateStatus={handleUpdateOrderStatus}
                  onMarkAllRead={handleMarkAllOrdersRead}
                  onRefresh={fetchOrders}
                />
              )}

              {/* ── Menu Items View ──────────────────────────────── */}
              {activeView === "menu" && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 flex-wrap">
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

                    <div className="flex items-center gap-2">
                      <Filter className="w-3.5 h-3.5 text-brand-slate" />
                      <select
                        value={categoryFilter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="text-sm font-body border border-brand-ivory-muted rounded-lg px-3 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-brand-gold/40 focus:border-brand-gold transition-all text-brand-charcoal"
                      >
                        <option value="all">All Categories</option>
                        {menuCategories
                          .filter((c) => c.id !== "all")
                          .map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.label}
                            </option>
                          ))}
                      </select>
                    </div>

                    <div className="ml-auto flex items-center gap-3">
                      <span className="font-body text-xs text-brand-slate">
                        {filteredItems.length} of {items.length} items
                      </span>
                      <Button
                        variant="primary"
                        size="md"
                        onClick={() => {
                          setEditingItem(null);
                          setModalOpen(true);
                        }}
                      >
                        <Plus className="w-4 h-4" />
                        Add Menu Item
                      </Button>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-brand-ivory-muted shadow-card overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-brand-ivory-muted bg-brand-ivory/50">
                            {[
                              "Item & Photo",
                              "Category",
                              "Dietary",
                              "Price",
                              "Status",
                              "Actions",
                            ].map((h) => (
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
                              onEdit={(target) => {
                                setEditingItem(target);
                                setModalOpen(true);
                              }}
                              onDelete={handleDeleteItem}
                            />
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {filteredItems.length === 0 && (
                      <div className="py-16 text-center">
                        <p className="font-display text-lg text-brand-charcoal-muted">
                          No items found
                        </p>
                        <p className="font-body text-sm text-brand-slate mt-1">
                          Try adjusting your search or add a new dish.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ── Categories View ──────────────────────────────── */}
              {activeView === "categories" && (
                <div className="bg-white rounded-2xl border border-brand-ivory-muted shadow-card p-8">
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                    {menuCategories
                      .filter((c) => c.id !== "all")
                      .map((cat, i) => {
                        const count = items.filter(
                          (item) => item.category === cat.id
                        ).length;
                        return (
                          <motion.button
                            type="button"
                            key={cat.id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: i * 0.04 }}
                            onClick={() => {
                              setFilter(cat.id);
                              setActiveView("menu");
                            }}
                            className="flex flex-col items-center gap-2 p-5 bg-brand-ivory rounded-xl border border-brand-ivory-muted hover:border-brand-gold/50 hover:bg-brand-gold/5 transition-all cursor-pointer"
                          >
                            <span className="text-3xl">{cat.icon}</span>
                            <p className="font-body font-medium text-sm text-brand-charcoal text-center">
                              {cat.label}
                            </p>
                            <span className="font-body text-xs text-brand-slate bg-white px-2.5 py-1 rounded-full border border-brand-ivory-muted">
                              {count} items
                            </span>
                          </motion.button>
                        );
                      })}
                  </div>
                </div>
              )}

              {/* ── QR & Menu Links View ─────────────────────────── */}
              {activeView === "qr" && <QrLinksPanel />}

              {/* ── White-Label Branding View ────────────────────── */}
              {activeView === "branding" && <BrandingPanel />}

              {/* ── Live Analytics View ──────────────────────────── */}
              {activeView === "analytics" && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white rounded-2xl border border-brand-ivory-muted shadow-card p-6 space-y-2">
                      <div className="flex items-center gap-2 text-xs font-body text-brand-slate">
                        <ShoppingBag className="w-4 h-4 text-brand-gold-dark" />
                        Active / Completed Orders
                      </div>
                      <p className="font-display text-3xl text-brand-charcoal">
                        {analyticsSummary.activeOrderCount}
                      </p>
                      <p className="text-xs font-body text-brand-slate-light">
                        {analyticsSummary.totalOrders} total submitted
                      </p>
                    </div>

                    <div className="bg-white rounded-2xl border border-brand-ivory-muted shadow-card p-6 space-y-2">
                      <div className="flex items-center gap-2 text-xs font-body text-brand-slate">
                        <DollarSign className="w-4 h-4 text-emerald-600" />
                        Order Revenue
                      </div>
                      <p className="font-display text-3xl text-brand-charcoal">
                        {formatPrice(analyticsSummary.revenue, branding.currency)}
                      </p>
                      <p className="text-xs font-body text-brand-slate-light">
                        Excludes cancelled orders
                      </p>
                    </div>

                    <div className="bg-white rounded-2xl border border-brand-ivory-muted shadow-card p-6 space-y-2">
                      <div className="flex items-center gap-2 text-xs font-body text-brand-slate">
                        <TrendingUp className="w-4 h-4 text-blue-600" />
                        Average Order Value
                      </div>
                      <p className="font-display text-3xl text-brand-charcoal">
                        {formatPrice(analyticsSummary.avgOrder, branding.currency)}
                      </p>
                      <p className="text-xs font-body text-brand-slate-light">
                        Across active orders
                      </p>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-brand-ivory-muted shadow-card p-6 space-y-4">
                    <h3 className="font-display text-lg text-brand-charcoal">
                      Top Ordered Dishes
                    </h3>
                    {analyticsSummary.topDishes.length === 0 ? (
                      <p className="text-xs font-body text-brand-slate">
                        Top dish rankings will appear once guests place orders.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {analyticsSummary.topDishes.map((dish, idx) => (
                          <div
                            key={dish.name}
                            className="flex items-center justify-between py-2 border-b border-brand-ivory-muted last:border-0 text-sm font-body"
                          >
                            <div className="flex items-center gap-3">
                              <span className="w-6 h-6 rounded-full bg-brand-ivory-dark text-brand-charcoal text-xs font-semibold flex items-center justify-center">
                                {idx + 1}
                              </span>
                              <span className="text-brand-charcoal font-medium">
                                {dish.name}
                              </span>
                            </div>
                            <div className="flex items-center gap-4 text-xs">
                              <span className="text-brand-slate">{dish.qty} ordered</span>
                              <span className="font-semibold text-brand-charcoal">
                                {formatPrice(dish.revenue, branding.currency)}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* ── Dish Add/Edit/Photo Modal ─────────────────────────────── */}
      <MenuItemModal
        isOpen={modalOpen}
        item={editingItem}
        categories={menuCategories}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveModal}
      />

      {/* ── Live New Order Notification Toast ─────────────────────── */}
      <AnimatePresence>
        {newOrderToast && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 w-80 bg-brand-charcoal text-brand-ivory rounded-2xl shadow-2xl border border-brand-gold/40 p-4 space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-brand-gold/20 flex items-center justify-center">
                  <BellRing className="w-4 h-4 text-brand-gold animate-bounce" />
                </span>
                <div>
                  <p className="text-xs font-body font-bold text-brand-gold uppercase tracking-wider">
                    New Order Received
                  </p>
                  <p className="text-sm font-display">
                    #{newOrderToast.orderCode} · {newOrderToast.tableNumber}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setNewOrderToast(null)}
                className="text-xs text-brand-charcoal-muted hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="text-xs font-body text-brand-ivory/80 flex items-center justify-between">
              <span>{newOrderToast.items.length} line item(s)</span>
              <span className="font-semibold text-brand-gold">
                {formatPrice(newOrderToast.totalAmount, newOrderToast.currency)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                setActiveView("orders");
                setNewOrderToast(null);
              }}
              className="w-full py-2 rounded-lg bg-brand-gold text-brand-charcoal text-xs font-body font-semibold uppercase tracking-wider hover:bg-brand-gold-light transition-colors"
            >
              View in Live Orders
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
