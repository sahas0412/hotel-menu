/**
 * @file components/menu/CartDrawer.tsx
 * @description Slide-up cart summary drawer for the Guest Menu.
 *              Shows all cart items, quantities, subtotal, and a "Place Order" CTA.
 *              Triggered by the floating cart button.
 */

"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Minus, Plus, ShoppingBag, ChevronRight } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useBranding } from "@/context/BrandingContext";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { items, totalItems, totalPrice, increment, decrement, clearCart } = useCart();
  const { branding } = useBranding();
  const currency = branding.currency;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
          />

          {/* Drawer Panel */}
          <motion.div
            key="drawer"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 32 }}
            className="fixed bottom-0 left-0 right-0 z-50 max-w-mobile mx-auto bg-white rounded-t-3xl shadow-2xl max-h-[85vh] flex flex-col"
          >
            {/* Drag handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 bg-brand-ivory-muted rounded-full" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-brand-ivory-muted">
              <div>
                <h2 className="font-display text-xl text-brand-charcoal">Your Order</h2>
                <p className="text-xs text-brand-slate font-body mt-0.5">
                  {totalItems} {totalItems === 1 ? "item" : "items"}
                </p>
              </div>
              <button
                onClick={onClose}
                className="w-9 h-9 flex items-center justify-center rounded-full bg-brand-ivory-dark text-brand-slate hover:text-brand-charcoal transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Items list */}
            <div className="flex-1 overflow-y-auto px-5 py-3 space-y-3 scrollbar-elegant">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 gap-3 text-brand-slate">
                  <ShoppingBag className="w-10 h-10 text-brand-ivory-muted" strokeWidth={1} />
                  <p className="font-body text-sm">Your order is empty</p>
                  <p className="font-body text-xs text-brand-slate-light">Browse the menu to add items</p>
                </div>
              ) : (
                items.map(({ menuItem, quantity }) => (
                  <div
                    key={menuItem.id}
                    className="flex items-center gap-3 py-3 border-b border-brand-ivory-muted last:border-0"
                  >
                    {/* Item info */}
                    <div className="flex-1 min-w-0">
                      <p className="font-body font-medium text-sm text-brand-charcoal truncate">
                        {menuItem.name}
                      </p>
                      <p className="font-body text-xs text-brand-slate mt-0.5">
                        {formatPrice(menuItem.price, currency)} each
                      </p>
                    </div>

                    {/* Quantity stepper */}
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => decrement(menuItem.id)}
                        className="w-7 h-7 flex items-center justify-center rounded-full border border-brand-ivory-muted text-brand-charcoal hover:bg-brand-ivory-dark transition-colors"
                      >
                        <Minus className="w-3 h-3" strokeWidth={2.5} />
                      </button>
                      <span className="w-5 text-center font-body font-semibold text-sm text-brand-charcoal">
                        {quantity}
                      </span>
                      <button
                        onClick={() => increment(menuItem.id)}
                        className="w-7 h-7 flex items-center justify-center rounded-full border border-brand-ivory-muted text-brand-charcoal hover:bg-brand-ivory-dark transition-colors"
                      >
                        <Plus className="w-3 h-3" strokeWidth={2.5} />
                      </button>
                    </div>

                    {/* Line total */}
                    <span className="font-body font-semibold text-sm text-brand-charcoal w-14 text-right shrink-0">
                      {formatPrice(menuItem.price * quantity, currency)}
                    </span>
                  </div>
                ))
              )}
            </div>

            {/* Footer — totals & CTA */}
            {items.length > 0 && (
              <div className="px-5 pb-8 pt-3 border-t border-brand-ivory-muted space-y-4 bg-white">
                {/* Subtotal */}
                <div className="flex items-center justify-between">
                  <span className="font-body text-sm text-brand-slate">Subtotal</span>
                  <span className="font-body font-semibold text-brand-charcoal">
                    {formatPrice(totalPrice, currency)}
                  </span>
                </div>
                <p className="text-[10px] text-brand-slate-light font-body">
                  Taxes & service charge will be added at checkout
                </p>

                {/* Place Order CTA */}
                <Button
                  variant="primary"
                  size="lg"
                  className="w-full rounded-xl text-sm"
                  onClick={() => {
                    alert(`Order placed! Total: ${formatPrice(totalPrice, currency)}\n\nIn production, this would send the order to your POS system.`);
                    clearCart();
                    onClose();
                  }}
                >
                  Place Order
                  <ChevronRight className="w-4 h-4" />
                </Button>

                {/* Clear cart link */}
                <button
                  onClick={clearCart}
                  className="w-full text-center text-xs text-brand-slate-light hover:text-brand-slate font-body transition-colors"
                >
                  Clear order
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
