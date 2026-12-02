/**
 * @file components/admin/StatsBar.tsx
 * @description Top statistics bar on the Admin Dashboard showing key metrics:
 *              pending orders, total items, available, and out-of-stock count.
 */

"use client";

import { motion } from "framer-motion";
import { Package, CheckCircle, XCircle, BellRing } from "lucide-react";
import { AdminStats } from "@/types";

interface StatCardProps {
  label: string;
  value: number;
  icon: React.ElementType;
  colour: string;
  index: number;
}

function StatCard({ label, value, icon: Icon, colour, index }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      className="bg-white rounded-xl px-5 py-4 border border-brand-ivory-muted shadow-card flex items-center gap-4"
    >
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${colour}`}>
        <Icon className="w-5 h-5" strokeWidth={1.5} />
      </div>
      <div>
        <p className="font-body text-2xl font-semibold text-brand-charcoal leading-none">
          {value}
        </p>
        <p className="font-body text-xs text-brand-slate mt-1">{label}</p>
      </div>
    </motion.div>
  );
}

interface StatsBarProps {
  stats: AdminStats;
}

export function StatsBar({ stats }: StatsBarProps) {
  const cards = [
    {
      label: "Pending Orders",
      value: stats.pendingOrders ?? 0,
      icon: BellRing,
      colour:
        (stats.pendingOrders ?? 0) > 0
          ? "bg-amber-50 text-amber-600"
          : "bg-brand-ivory-dark text-brand-gold-dark",
    },
    {
      label: "Total Items",
      value: stats.totalItems,
      icon: Package,
      colour: "bg-blue-50 text-blue-600",
    },
    {
      label: "Available",
      value: stats.availableItems,
      icon: CheckCircle,
      colour: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Out of Stock",
      value: stats.outOfStock,
      icon: XCircle,
      colour: "bg-red-50 text-red-500",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, i) => (
        <StatCard key={card.label} {...card} index={i} />
      ))}
    </div>
  );
}
