/**
 * @file components/menu/MenuCard.tsx
 * @description Individual dish card for the Guest Menu.
 *              Features: Framer Motion entrance, image with lazy-load skeleton,
 *              dietary badges, price tag, "Out of Stock" overlay, and
 *              animated Add/Quantity counter micro-interaction.
 */

"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Minus, Clock, Flame, Star } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { useCart } from "@/context/CartContext";
import { useBranding } from "@/context/BrandingContext";
import { MenuItem } from "@/types";
import { cn, formatPrice, formatPrepTime, FALLBACK_FOOD_IMAGE } from "@/lib/utils";

interface MenuCardProps {
  item: MenuItem;
  /** Animation delay stagger index */
  index?: number;
}

export function MenuCard({ item, index = 0 }: MenuCardProps) {
  const { addItem, increment, decrement, getItemQuantity } = useCart();
  const { branding } = useBranding();
  const [imgSrc, setImgSrc] = useState(item.imageUrl || FALLBACK_FOOD_IMAGE);
  const [imgLoaded, setImgLoaded] = useState(false);
  const quantity = getItemQuantity(item.id);

  useEffect(() => {
    setImgSrc(item.imageUrl || FALLBACK_FOOD_IMAGE);
    setImgLoaded(false);
  }, [item.imageUrl]);

  const primary = branding.primaryColor || "#C9A96E";
  const currency = branding.currency || item.currency || "USD";

  const cardVariants = {
    hidden: { opacity: 0, y: 24 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.45,
        delay: Math.min(index, 8) * 0.06,
        ease: [0.25, 0.1, 0.25, 1],
      },
    },
  };

  const buttonVariants = {
    tap: { scale: 0.88 },
  };

  return (
    <motion.article
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      className={cn(
        "relative bg-white rounded-2xl overflow-hidden shadow-card hover:shadow-card-hover transition-shadow duration-300",
        !item.isAvailable && "opacity-70"
      )}
    >
      {/* ── Out-of-Stock Overlay ─────────────────────────────────────── */}
      {!item.isAvailable && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/30 rounded-2xl backdrop-blur-[2px]">
          <span className="bg-brand-charcoal text-brand-ivory text-xs font-body font-semibold tracking-widest uppercase px-4 py-2 rounded-full">
            Temporarily Unavailable
          </span>
        </div>
      )}

      {/* ── Featured Badge ───────────────────────────────────────────── */}
      {item.isFeatured && (
        <div
          className="absolute top-3 left-3 z-10 flex items-center gap-1 text-brand-charcoal text-[10px] font-body font-semibold tracking-wider uppercase px-2.5 py-1 rounded-full shadow-sm"
          style={{ backgroundColor: primary }}
        >
          <Star className="w-2.5 h-2.5 fill-current" />
          Featured
        </div>
      )}

      {/* ── Dish Image ───────────────────────────────────────────────── */}
      <div className="relative h-48 w-full bg-brand-ivory-dark overflow-hidden">
        {!imgLoaded && (
          <div className="absolute inset-0 bg-gradient-to-r from-brand-ivory-dark via-brand-ivory to-brand-ivory-dark shimmer" />
        )}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imgSrc}
          alt={item.name}
          loading="lazy"
          className={cn(
            "w-full h-full object-cover transition-all duration-700",
            imgLoaded ? "opacity-100 scale-100" : "opacity-0 scale-105"
          )}
          onLoad={() => setImgLoaded(true)}
          onError={() => {
            if (imgSrc !== FALLBACK_FOOD_IMAGE) {
              setImgSrc(FALLBACK_FOOD_IMAGE);
            }
            setImgLoaded(true);
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-white/20 to-transparent pointer-events-none" />
      </div>

      {/* ── Card Body ────────────────────────────────────────────────── */}
      <div className="p-4 space-y-3">
        {/* Name & Price row */}
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-[17px] leading-snug text-brand-charcoal flex-1">
            {item.name}
          </h3>
          <div className="text-right shrink-0">
            <span className="font-body font-semibold text-brand-charcoal text-base">
              {formatPrice(item.price, currency)}
            </span>
          </div>
        </div>

        {/* Description */}
        <p className="font-body text-xs text-brand-slate leading-relaxed line-clamp-3">
          {item.description}
        </p>

        {/* Meta row — prep time & calories */}
        {(item.preparationTime || item.calories) && (
          <div className="flex items-center gap-3 text-[11px] text-brand-slate-light font-body">
            {item.preparationTime && (
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {formatPrepTime(item.preparationTime)}
              </span>
            )}
            {item.calories && (
              <span className="flex items-center gap-1">
                <Flame className="w-3 h-3" />
                {item.calories} kcal
              </span>
            )}
          </div>
        )}

        {/* Dietary Badges */}
        {item.dietaryTags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {item.dietaryTags.map((tag) => (
              <Badge key={tag} tag={tag} />
            ))}
          </div>
        )}

        {/* ── Add to Order / Quantity Control ─────────────────────── */}
        <div className="pt-1">
          <AnimatePresence mode="wait">
            {quantity === 0 ? (
              <motion.button
                key="add"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.18 }}
                whileTap="tap"
                variants={buttonVariants}
                onClick={() => item.isAvailable && addItem(item)}
                disabled={!item.isAvailable}
                className={cn(
                  "w-full flex items-center justify-center gap-2 py-2.5 rounded-xl",
                  "bg-brand-charcoal text-brand-ivory text-xs font-body font-semibold tracking-wider uppercase",
                  "hover:bg-brand-charcoal-light transition-colors duration-200",
                  "disabled:opacity-50 disabled:cursor-not-allowed"
                )}
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
                Add to Order
              </motion.button>
            ) : (
              <motion.div
                key="qty"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.18 }}
                className="flex items-center justify-between bg-brand-charcoal rounded-xl overflow-hidden"
              >
                <motion.button
                  whileTap="tap"
                  variants={buttonVariants}
                  onClick={() => decrement(item.id)}
                  className="flex-1 flex items-center justify-center py-2.5 text-brand-ivory hover:bg-brand-charcoal-light transition-colors"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" strokeWidth={2.5} />
                </motion.button>

                <motion.span
                  key={quantity}
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="w-10 text-center font-body font-bold text-sm select-none"
                  style={{ color: primary }}
                >
                  {quantity}
                </motion.span>

                <motion.button
                  whileTap="tap"
                  variants={buttonVariants}
                  onClick={() => increment(item.id)}
                  className="flex-1 flex items-center justify-center py-2.5 text-brand-ivory hover:bg-brand-charcoal-light transition-colors"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" strokeWidth={2.5} />
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.article>
  );
}
