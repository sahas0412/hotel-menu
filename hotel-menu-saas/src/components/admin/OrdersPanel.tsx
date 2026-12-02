/**
 * @file components/admin/OrdersPanel.tsx
 * @description Live Orders section inside the Management Panel.
 *              Shows real-time incoming orders from the Guest Menu with status
 *              management, unread badges, and table numbers.
 */

"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  BellRing,
  CheckCheck,
  Clock,
  ChefHat,
  CheckCircle2,
  XCircle,
  MapPin,
  RefreshCw,
} from "lucide-react";
import { Order, OrderStatus } from "@/types";
import { cn, formatPrice, formatRelativeTime } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

interface OrdersPanelProps {
  orders: Order[];
  onUpdateStatus: (id: number, status: OrderStatus) => Promise<void>;
  onMarkAllRead: () => Promise<void>;
  onRefresh: () => Promise<void>;
}

const STATUS_BADGES: Record<
  OrderStatus,
  { label: string; cls: string; icon: React.ElementType }
> = {
  pending: {
    label: "New / Pending",
    cls: "bg-amber-50 text-amber-800 border-amber-200",
    icon: Clock,
  },
  preparing: {
    label: "Preparing",
    cls: "bg-blue-50 text-blue-700 border-blue-200",
    icon: ChefHat,
  },
  served: {
    label: "Served",
    cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
    icon: CheckCircle2,
  },
  cancelled: {
    label: "Cancelled",
    cls: "bg-red-50 text-red-700 border-red-200",
    icon: XCircle,
  },
};

export function OrdersPanel({
  orders,
  onUpdateStatus,
  onMarkAllRead,
  onRefresh,
}: OrdersPanelProps) {
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [busyId, setBusyId] = useState<number | null>(null);

  const unreadCount = useMemo(
    () => orders.filter((o) => !o.isRead).length,
    [orders]
  );

  const filtered = useMemo(() => {
    if (statusFilter === "all") return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const handleStatusChange = async (id: number, status: OrderStatus) => {
    setBusyId(id);
    try {
      await onUpdateStatus(id, status);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(["all", "pending", "preparing", "served", "cancelled"] as const).map((tab) => {
            const count =
              tab === "all"
                ? orders.length
                : orders.filter((o) => o.status === tab).length;
            return (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className={cn(
                  "px-3.5 py-2 rounded-lg text-xs font-body font-medium capitalize transition-all border",
                  statusFilter === tab
                    ? "bg-brand-charcoal text-brand-gold border-brand-charcoal"
                    : "bg-white text-brand-slate border-brand-ivory-muted hover:text-brand-charcoal"
                )}
              >
                {tab} ({count})
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={onMarkAllRead}>
              <CheckCheck className="w-3.5 h-3.5" />
              Mark All Seen ({unreadCount})
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={onRefresh}>
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-brand-ivory-muted shadow-card p-12 text-center space-y-3">
          <div className="w-14 h-14 rounded-full bg-brand-ivory-dark mx-auto flex items-center justify-center">
            <BellRing className="w-6 h-6 text-brand-gold" strokeWidth={1.5} />
          </div>
          <h3 className="font-display text-lg text-brand-charcoal">No Orders Yet</h3>
          <p className="font-body text-xs text-brand-slate max-w-sm mx-auto">
            When a guest places an order from the QR menu card, it will appear here
            automatically with an instant notification alert.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((order, idx) => {
            const badge = STATUS_BADGES[order.status] || STATUS_BADGES.pending;
            const StatusIcon = badge.icon;
            const isBusy = busyId === order.id;

            return (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(idx, 6) * 0.04 }}
                className={cn(
                  "bg-white rounded-2xl border shadow-card p-5 space-y-4 transition-all",
                  !order.isRead
                    ? "border-brand-gold ring-2 ring-brand-gold/20"
                    : "border-brand-ivory-muted"
                )}
              >
                {/* Order Header */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-display text-lg text-brand-charcoal">
                        #{order.orderCode}
                      </span>
                      {!order.isRead && (
                        <span className="bg-brand-gold text-brand-charcoal text-[10px] font-body font-bold uppercase tracking-wider px-2 py-0.5 rounded-full animate-pulse">
                          New
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 bg-brand-ivory-dark text-brand-charcoal text-xs font-body font-medium px-2.5 py-0.5 rounded-full">
                        <MapPin className="w-3 h-3 text-brand-gold-dark" />
                        {order.tableNumber}
                      </span>
                    </div>
                    <p className="font-body text-xs text-brand-slate mt-1">
                      {formatRelativeTime(order.createdAt)} ·{" "}
                      {new Date(order.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>

                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 text-xs font-body font-medium px-2.5 py-1 rounded-full border",
                      badge.cls
                    )}
                  >
                    <StatusIcon className="w-3.5 h-3.5" />
                    {badge.label}
                  </span>
                </div>

                {/* Items */}
                <div className="bg-brand-ivory/50 rounded-xl p-3.5 space-y-2 border border-brand-ivory-muted">
                  {order.items.map((item) => (
                    <div
                      key={`${order.id}-${item.id}`}
                      className="flex items-center justify-between text-xs font-body"
                    >
                      <span className="text-brand-charcoal">
                        <strong className="font-semibold">{item.quantity} ×</strong>{" "}
                        {item.name}
                      </span>
                      <span className="text-brand-slate font-medium">
                        {formatPrice(item.price * item.quantity, order.currency)}
                      </span>
                    </div>
                  ))}
                  <div className="pt-2 border-t border-brand-ivory-muted flex items-center justify-between text-sm font-body font-semibold text-brand-charcoal">
                    <span>Order Total</span>
                    <span>{formatPrice(order.totalAmount, order.currency)}</span>
                  </div>
                </div>

                {/* Guest Notes */}
                {order.guestNotes && (
                  <div className="text-xs font-body text-brand-charcoal bg-amber-50/70 border border-amber-200/80 rounded-lg px-3 py-2">
                    <span className="font-semibold text-amber-900">Guest Note: </span>
                    {order.guestNotes}
                  </div>
                )}

                {/* Workflow Actions */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {order.status === "pending" && (
                    <>
                      <Button
                        size="sm"
                        variant="primary"
                        loading={isBusy}
                        onClick={() => handleStatusChange(order.id, "preparing")}
                      >
                        <ChefHat className="w-3.5 h-3.5" />
                        Accept &amp; Prepare
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        disabled={isBusy}
                        onClick={() => handleStatusChange(order.id, "cancelled")}
                      >
                        Cancel
                      </Button>
                    </>
                  )}

                  {order.status === "preparing" && (
                    <Button
                      size="sm"
                      variant="primary"
                      loading={isBusy}
                      onClick={() => handleStatusChange(order.id, "served")}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Mark as Served
                    </Button>
                  )}

                  {(order.status === "served" || order.status === "cancelled") &&
                    !order.isRead && (
                      <Button
                        size="sm"
                        variant="ghost"
                        loading={isBusy}
                        onClick={() => handleStatusChange(order.id, order.status)}
                      >
                        Mark as Seen
                      </Button>
                    )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
