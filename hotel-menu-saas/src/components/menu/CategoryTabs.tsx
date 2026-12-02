/**
 * @file components/menu/CategoryTabs.tsx
 * @description Horizontally scrollable category tab bar for the Guest Menu.
 *              Active tab has an animated pill indicator (Framer Motion layoutId).
 */

"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import { MenuCategory } from "@/types";
import { useBranding } from "@/context/BrandingContext";
import { cn } from "@/lib/utils";

interface CategoryTabsProps {
  categories: MenuCategory[];
  activeCategory: string;
  onSelect: (id: string) => void;
  /** Per-category item counts shown as a small bubble */
  counts?: Record<string, number>;
}

export function CategoryTabs({
  categories,
  activeCategory,
  onSelect,
  counts,
}: CategoryTabsProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { branding } = useBranding();
  const primary = branding.primaryColor || "#C9A96E";

  const handleSelect = (id: string) => {
    onSelect(id);
    const el = document.getElementById(`tab-${id}`);
    el?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  };

  return (
    <div className="relative">
      {/* Fade masks on left/right edges */}
      <div className="absolute left-0 top-0 bottom-0 w-6 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-6 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none" />

      {/* Scrollable tab strip */}
      <div
        ref={scrollRef}
        className="flex items-center gap-1 overflow-x-auto scrollbar-hide px-4 py-3"
      >
        {categories.map((cat) => {
          const isActive = cat.id === activeCategory;
          const count = counts?.[cat.id];

          return (
            <button
              key={cat.id}
              id={`tab-${cat.id}`}
              onClick={() => handleSelect(cat.id)}
              className={cn(
                "relative flex items-center gap-1.5 px-4 py-2 text-xs font-body font-medium whitespace-nowrap rounded-full transition-colors duration-200 shrink-0",
                isActive
                  ? "text-brand-charcoal"
                  : "text-brand-slate hover:text-brand-charcoal"
              )}
            >
              {/* Animated pill background for active tab */}
              {isActive && (
                <motion.span
                  layoutId="activeTabPill"
                  className="absolute inset-0 rounded-full bg-brand-ivory-dark border"
                  style={{ borderColor: `${primary}55` }}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}

              <span className="relative z-10 flex items-center gap-1.5">
                {cat.icon && <span className="text-sm">{cat.icon}</span>}
                {cat.label}
                {/* Item count bubble */}
                {count !== undefined && count > 0 && (
                  <span
                    className={cn(
                      "text-[9px] font-semibold px-1.5 py-0.5 rounded-full",
                      isActive
                        ? "text-brand-charcoal"
                        : "bg-brand-ivory-dark text-brand-slate"
                    )}
                    style={isActive ? { backgroundColor: primary } : undefined}
                  >
                    {count}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
