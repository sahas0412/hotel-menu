/**
 * @file components/admin/MenuItemRow.tsx
 * @description A single row in the admin menu item table.
 *              Features: clickable food photo edit, inline price edit,
 *              availability toggle, featured star, full edit modal, and delete.
 */

"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Edit2,
  Check,
  X,
  Eye,
  EyeOff,
  Star,
  Camera,
  Trash2,
  Pencil,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { MenuItem } from "@/types";
import { formatPrice, cn, FALLBACK_FOOD_IMAGE } from "@/lib/utils";
import { useBranding } from "@/context/BrandingContext";

interface MenuItemRowProps {
  item: MenuItem;
  onToggleAvailability: (id: string) => void;
  onUpdatePrice: (id: string, price: number) => void;
  onToggleFeatured: (id: string) => void;
  onEdit: (item: MenuItem) => void;
  onDelete: (id: string) => void;
  index: number;
}

export function MenuItemRow({
  item,
  onToggleAvailability,
  onUpdatePrice,
  onToggleFeatured,
  onEdit,
  onDelete,
  index,
}: MenuItemRowProps) {
  const { branding } = useBranding();
  const currency = branding.currency || item.currency || "USD";

  const [isEditingPrice, setIsEditingPrice] = useState(false);
  const [priceInput, setPriceInput] = useState(String(item.price));
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setPriceInput(String(item.price));
  }, [item.price]);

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
      transition={{ delay: Math.min(index, 12) * 0.03, duration: 0.3 }}
      className={cn(
        "border-b border-brand-ivory-muted hover:bg-brand-ivory/60 transition-colors",
        !item.isAvailable && "opacity-65"
      )}
    >
      {/* ── Photo & Name ──────────────────────────────────────────── */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          {/* Clickable Thumbnail to change photo */}
          <button
            type="button"
            onClick={() => onEdit(item)}
            className="group relative w-12 h-12 rounded-lg overflow-hidden bg-brand-ivory-dark shrink-0 border border-brand-ivory-muted"
            title="Click to change food photo or details"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.imageUrl || FALLBACK_FOOD_IMAGE}
              alt={item.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = FALLBACK_FOOD_IMAGE;
              }}
            />
            <span className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <Camera className="w-4 h-4 text-white" />
            </span>
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="font-body font-medium text-sm text-brand-charcoal truncate max-w-[190px]">
                {item.name}
              </p>
              <button
                type="button"
                onClick={() => onToggleFeatured(item.id)}
                className={cn(
                  "transition-colors",
                  item.isFeatured
                    ? "text-brand-gold"
                    : "text-brand-ivory-muted hover:text-brand-gold/50"
                )}
                title={item.isFeatured ? "Remove featured" : "Mark as featured"}
              >
                <Star className={cn("w-3.5 h-3.5", item.isFeatured && "fill-current")} />
              </button>
            </div>
            <p className="font-body text-xs text-brand-slate truncate max-w-[200px] mt-0.5">
              {item.description}
            </p>
          </div>
        </div>
      </td>

      {/* ── Category ─────────────────────────────────────────────── */}
      <td className="px-4 py-3">
        <span className="font-body text-xs text-brand-slate capitalize">
          {item.category}
        </span>
      </td>

      {/* ── Dietary Tags ─────────────────────────────────────────── */}
      <td className="px-4 py-3">
        <div className="flex flex-wrap gap-1">
          {item.dietaryTags.slice(0, 2).map((tag) => (
            <Badge key={tag} tag={tag} />
          ))}
          {item.dietaryTags.length > 2 && (
            <span className="text-[10px] text-brand-slate font-body">
              +{item.dietaryTags.length - 2}
            </span>
          )}
        </div>
      </td>

      {/* ── Price (Inline Edit) ───────────────────────────────────── */}
      <td className="px-4 py-3">
        {isEditingPrice ? (
          <div className="flex items-center gap-1.5">
            <input
              type="number"
              step="0.01"
              min="0.01"
              value={priceInput}
              onChange={(e) => setPriceInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitPrice();
                if (e.key === "Escape") {
                  setPriceInput(String(item.price));
                  setIsEditingPrice(false);
                }
              }}
              autoFocus
              className="w-20 border border-brand-gold/50 rounded px-2 py-1 text-xs font-body font-medium text-brand-charcoal focus:outline-none focus:ring-1 focus:ring-brand-gold"
            />
            <button
              type="button"
              onClick={commitPrice}
              className="text-emerald-600 hover:text-emerald-700"
              aria-label="Save price"
            >
              <Check className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setPriceInput(String(item.price));
                setIsEditingPrice(false);
              }}
              className="text-red-500 hover:text-red-600"
              aria-label="Cancel price edit"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setIsEditingPrice(true)}
            className="flex items-center gap-1.5 group"
            title="Click to edit price"
          >
            <span className="font-body font-semibold text-sm text-brand-charcoal">
              {formatPrice(item.price, currency)}
            </span>
            <Edit2 className="w-3 h-3 text-brand-slate opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>
        )}
      </td>

      {/* ── Availability Toggle ───────────────────────────────────── */}
      <td className="px-4 py-3">
        <button
          type="button"
          onClick={() => onToggleAvailability(item.id)}
          className={cn(
            "flex items-center gap-1.5 text-xs font-body font-medium px-2.5 py-1.5 rounded-full transition-all duration-200",
            item.isAvailable
              ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
              : "bg-red-50 text-red-600 hover:bg-red-100"
          )}
        >
          {item.isAvailable ? (
            <>
              <Eye className="w-3 h-3" /> Available
            </>
          ) : (
            <>
              <EyeOff className="w-3 h-3" /> Hidden
            </>
          )}
        </button>
      </td>

      {/* ── Edit / Photo / Delete Actions ─────────────────────────── */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onEdit(item)}
            className="inline-flex items-center gap-1 text-xs font-body text-brand-charcoal bg-brand-ivory hover:bg-brand-ivory-dark border border-brand-ivory-muted px-2.5 py-1.5 rounded-lg transition-colors"
            title="Edit dish & photo"
          >
            <Pencil className="w-3 h-3 text-brand-gold-dark" />
            Edit
          </button>

          {confirmDelete ? (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onDelete(item.id)}
                className="text-[11px] font-body font-semibold text-white bg-red-600 hover:bg-red-700 px-2 py-1.5 rounded-lg"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="text-[11px] font-body text-brand-slate hover:text-brand-charcoal px-1.5 py-1.5"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="p-1.5 rounded-lg text-brand-slate hover:text-red-600 hover:bg-red-50 transition-colors"
              title="Delete item"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </td>
    </motion.tr>
  );
}
