/**
 * @file components/admin/MenuItemRow.tsx
 * @description A single row in the admin menu item table.
 *              Features: availability toggle, price inline-edit, and hide button.
 */

"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Edit2, Check, X, Eye, EyeOff, Star } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { MenuItem } from "@/types";
import { formatPrice, cn } from "@/lib/utils";

interface MenuItemRowProps {
  item: MenuItem;
  onToggleAvailability: (id: string) => void;
  onUpdatePrice: (id: string, price: number) => void;
  onToggleFeatured: (id: string) => void;
  index: number;
}

export function MenuItemRow({
  item,
  onToggleAvailability,
  onUpdatePrice,
  onToggleFeatured,
  index,
}: MenuItemRowProps) {
  const [isEditingPrice, setIsEditingPrice] = useState(false);
  const [priceInput, setPriceInput]         = useState(String(item.price));

  const commitPrice = () => {
    const parsed = parseFloat(priceInput);
    if (!isNaN(parsed) && parsed > 0) {
      onUpdatePrice(item.id, parsed);
    } else {
      setPriceInput(String(item.price));
    }
    setIsEditingPrice(false);
  };

  return (
    <motion.tr
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.04, duration: 0.35 }}
      className={cn(
        "border-b border-brand-ivory-muted hover:bg-brand-ivory/60 transition-colors",
        !item.isAvailable && "opacity-60"
      )}
    >
      {/* ── Image & Name ──────────────────────────────────────────── */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          {/* Thumbnail */}
          <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-brand-ivory-dark shrink-0">
            <Image
              src={item.imageUrl}
              alt={item.name}
              fill
              className="object-cover"
              sizes="48px"
            />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="font-body font-medium text-sm text-brand-charcoal truncate max-w-[200px]">
                {item.name}
              </p>
              {/* Featured star */}
              <button
                onClick={() => onToggleFeatured(item.id)}
                className={cn(
                  "transition-colors",
                  item.isFeatured ? "text-brand-gold" : "text-brand-ivory-muted hover:text-brand-gold/50"
                )}
                title={item.isFeatured ? "Remove featured" : "Mark as featured"}
              >
                <Star className={cn("w-3.5 h-3.5", item.isFeatured && "fill-current")} />
              </button>
            </div>
            <p className="font-body text-xs text-brand-slate truncate max-w-[200px] mt-0.5">
              {item.description.substring(0, 55)}…
            </p>
          </div>
        </div>
      </td>

      {/* ── Category ─────────────────────────────────────────────── */}
      <td className="px-4 py-3">
        <span className="font-body text-xs text-brand-slate capitalize">{item.category}</span>
      </td>

      {/* ── Dietary Tags ─────────────────────────────────────────── */}
      <td className="px-4 py-3">
        <div className="flex flex-wrap gap-1">
          {item.dietaryTags.slice(0, 2).map((tag) => (
            <Badge key={tag} tag={tag} />
          ))}
          {item.dietaryTags.length > 2 && (
            <span className="text-[10px] text-brand-slate font-body">+{item.dietaryTags.length - 2}</span>
          )}
        </div>
      </td>

      {/* ── Price (Inline Edit) ───────────────────────────────────── */}
      <td className="px-4 py-3">
        {isEditingPrice ? (
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-brand-slate font-body">$</span>
            <input
              type="number"
              value={priceInput}
              onChange={(e) => setPriceInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitPrice();
                if (e.key === "Escape") { setPriceInput(String(item.price)); setIsEditingPrice(false); }
              }}
              autoFocus
              className="w-20 border border-brand-gold/50 rounded px-2 py-1 text-xs font-body font-medium text-brand-charcoal focus:outline-none focus:ring-1 focus:ring-brand-gold"
            />
            <button onClick={commitPrice} className="text-emerald-600 hover:text-emerald-700">
              <Check className="w-3.5 h-3.5" />
            </button>
            <button onClick={() => { setPriceInput(String(item.price)); setIsEditingPrice(false); }} className="text-red-500 hover:text-red-600">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => setIsEditingPrice(true)}
            className="flex items-center gap-1.5 group"
          >
            <span className="font-body font-semibold text-sm text-brand-charcoal">
              {formatPrice(item.price, item.currency)}
            </span>
            <Edit2 className="w-3 h-3 text-brand-slate opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>
        )}
      </td>

      {/* ── Availability Toggle ───────────────────────────────────── */}
      <td className="px-4 py-3">
        <button
          onClick={() => onToggleAvailability(item.id)}
          className={cn(
            "flex items-center gap-1.5 text-xs font-body font-medium px-2.5 py-1.5 rounded-full transition-all duration-200",
            item.isAvailable
              ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
              : "bg-red-50 text-red-600 hover:bg-red-100"
          )}
        >
          {item.isAvailable ? (
            <><Eye className="w-3 h-3" /> Available</>
          ) : (
            <><EyeOff className="w-3 h-3" /> Hidden</>
          )}
        </button>
      </td>
    </motion.tr>
  );
}
