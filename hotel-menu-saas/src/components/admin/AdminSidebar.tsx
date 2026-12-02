/**
 * @file components/admin/AdminSidebar.tsx
 * @description Left sidebar navigation for the Admin Dashboard.
 *              Shows hotel branding, nav items, and a logout button.
 */

"use client";

import { motion } from "framer-motion";
import {
  UtensilsCrossed, LayoutDashboard, List, Palette,
  BarChart3, LogOut, ChevronRight
} from "lucide-react";
import { AdminView } from "@/types";
import { useBranding } from "@/context/BrandingContext";
import { cn } from "@/lib/utils";

interface NavItem {
  id: AdminView;
  label: string;
  icon: React.ElementType;
  badge?: string;
}

const navItems: NavItem[] = [
  { id: "menu",       label: "Menu Items",     icon: List,            badge: "" },
  { id: "categories", label: "Categories",     icon: LayoutDashboard                  },
  { id: "branding",   label: "White-Label",    icon: Palette                          },
  { id: "analytics",  label: "Analytics",      icon: BarChart3,       badge: "Soon"  },
];

interface AdminSidebarProps {
  activeView: AdminView;
  onNavigate: (view: AdminView) => void;
}

export function AdminSidebar({ activeView, onNavigate }: AdminSidebarProps) {
  const { branding } = useBranding();

  return (
    <aside className="w-64 shrink-0 bg-brand-charcoal min-h-screen flex flex-col border-r border-brand-charcoal-light">
      {/* ── Brand Mark ─────────────────────────────────────────────── */}
      <div className="px-6 py-7 border-b border-brand-charcoal-light">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-gold/10 border border-brand-gold/30 flex items-center justify-center">
            <UtensilsCrossed className="w-5 h-5 text-brand-gold" strokeWidth={1.5} />
          </div>
          <div>
            <p className="font-display text-sm text-brand-ivory leading-tight line-clamp-1">
              {branding.hotelName}
            </p>
            <p className="font-body text-[10px] text-brand-charcoal-muted tracking-widest uppercase mt-0.5">
              Admin Portal
            </p>
          </div>
        </div>
      </div>

      {/* ── Navigation ─────────────────────────────────────────────── */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.id === activeView;

          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              disabled={item.badge === "Soon"}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-body font-medium transition-all duration-200",
                isActive
                  ? "bg-brand-gold/15 text-brand-gold"
                  : "text-brand-charcoal-muted hover:bg-brand-charcoal-light hover:text-brand-ivory",
                item.badge === "Soon" && "opacity-50 cursor-not-allowed"
              )}
            >
              {/* Active indicator bar */}
              {isActive && (
                <motion.span
                  layoutId="activeNav"
                  className="absolute left-3 w-1 h-5 bg-brand-gold rounded-full"
                  transition={{ type: "spring", stiffness: 500, damping: 35 }}
                />
              )}

              <Icon className="w-4 h-4 shrink-0" strokeWidth={isActive ? 2 : 1.5} />
              <span className="flex-1 text-left">{item.label}</span>

              {item.badge === "Soon" ? (
                <span className="text-[9px] bg-brand-charcoal-muted/40 text-brand-charcoal-muted px-1.5 py-0.5 rounded font-semibold tracking-wide uppercase">
                  {item.badge}
                </span>
              ) : isActive ? (
                <ChevronRight className="w-3.5 h-3.5 text-brand-gold/50" />
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* ── Footer ─────────────────────────────────────────────────── */}
      <div className="px-3 py-4 border-t border-brand-charcoal-light">
        <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-body text-brand-charcoal-muted hover:text-red-400 hover:bg-red-900/10 transition-all duration-200">
          <LogOut className="w-4 h-4" strokeWidth={1.5} />
          Sign Out
        </button>
        <p className="text-[10px] text-brand-charcoal-muted/50 font-body text-center mt-3">
          Hotel Menu SaaS v1.0
        </p>
      </div>
    </aside>
  );
}
