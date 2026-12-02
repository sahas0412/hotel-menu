/**
 * @file components/menu/CartDrawer.tsx
 * @description Slide-up cart summary drawer for the Guest Menu.
 *              Captures table/suite number and guest notes, submits live orders
 *              to `/api/orders`, and displays an order confirmation receipt.
 */

"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Minus,
  Plus,
  ShoppingBag,
  ChevronRight,
  CheckCircle2,
  MapPin,
  MessageSquare,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useBranding } from "@/context/BrandingContext";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Order } from "@/types";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  initialTable?: string;
}

export function CartDrawer({ isOpen, onClose, initialTable }: CartDrawerProps) {
  const { items, totalItems, totalPrice, increment, decrement, clearCart } = useCart();
  const { branding } = useBranding();
  const currency = branding.currency || "USD";
  const primary = branding.primaryColor || "#C9A96E";

  const [tableInput, setTableInput] = useState("");
  const [guestNotes, setGuestNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (initialTable) {
      setTableInput(
        initialTable.toLowerCase().includes(branding.tablePrefix.toLowerCase())
          ? initialTable
          : `${branding.tablePrefix} ${initialTable}`
      );
    } else if (!tableInput) {
      setTableInput(`${branding.tablePrefix} 1`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTable, branding.tablePrefix]);

  const handleClose = () => {
    setErrorMsg(null);
    if (confirmedOrder) {
      setConfirmedOrder(null);
    }
    onClose();
  };

  const handlePlaceOrder = async () => {
    if (!tableInput.trim()) {
      setErrorMsg(`Please enter your ${branding.tablePrefix.toLowerCase()} number.`);
      return;
    }

    setErrorMsg(null);
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tableNumber: tableInput.trim(),
          guestNotes: guestNotes.trim(),
          items: items.map(({ menuItem, quantity }) => ({
            id: menuItem.id,
            quantity,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.error || "Unable to place order. Please try again.");
        return;
      }

      setConfirmedOrder(data.order);
      setGuestNotes("");
      clearCart();
    } catch {
      setErrorMsg("Network error. Please try again or alert your server.");
    } finally {
      setIsSubmitting(false);
    }
  };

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
            onClick={handleClose}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
          />

          {/* Drawer Panel */}
          <motion.div
            key="drawer"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 32 }}
            className="fixed bottom-0 left-0 right-0 z-50 max-w-mobile mx-auto bg-white rounded-t-3xl shadow-2xl max-h-[88vh] flex flex-col"
          >
            {/* Drag handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 bg-brand-ivory-muted rounded-full" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-brand-ivory-muted">
              <div>
                <h2 className="font-display text-xl text-brand-charcoal">
                  {confirmedOrder ? "Order Confirmed" : "Your Order"}
                </h2>
                <p className="text-xs text-brand-slate font-body mt-0.5">
                  {confirmedOrder
                    ? `Sent directly to ${branding.hotelName} kitchen`
                    : `${totalItems} ${totalItems === 1 ? "item" : "items"}`}
                </p>
              </div>
              <button
                onClick={handleClose}
                className="w-9 h-9 flex items-center justify-center rounded-full bg-brand-ivory-dark text-brand-slate hover:text-brand-charcoal transition-colors"
                aria-label="Close drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 scrollbar-elegant">
              {confirmedOrder ? (
                <div className="py-6 text-center space-y-4">
                  <div
                    className="w-16 h-16 rounded-full mx-auto flex items-center justify-center"
                    style={{ backgroundColor: `${primary}22` }}
                  >
                    <CheckCircle2 className="w-9 h-9" style={{ color: primary }} />
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-body uppercase tracking-widest text-brand-slate">
                      Order Reference
                    </p>
                    <p className="font-display text-2xl text-brand-charcoal">
                      #{confirmedOrder.orderCode}
                    </p>
                    <p className="text-xs font-body text-brand-slate">
                      For <strong className="text-brand-charcoal">{confirmedOrder.tableNumber}</strong>
                    </p>
                  </div>

                  <div className="bg-brand-ivory rounded-xl p-4 text-left space-y-2 border border-brand-ivory-muted">
                    {confirmedOrder.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between text-xs font-body"
                      >
                        <span className="text-brand-charcoal">
                          {item.quantity} × {item.name}
                        </span>
                        <span className="font-semibold text-brand-charcoal">
                          {formatPrice(item.price * item.quantity, confirmedOrder.currency)}
                        </span>
                      </div>
                    ))}
                    <div className="pt-2 border-t border-brand-ivory-muted flex items-center justify-between text-sm font-body font-semibold text-brand-charcoal">
                      <span>Total</span>
                      <span>{formatPrice(confirmedOrder.totalAmount, confirmedOrder.currency)}</span>
                    </div>
                  </div>

                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full rounded-xl text-sm"
                    onClick={handleClose}
                  >
                    Return to Menu
                  </Button>
                </div>
              ) : items.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 gap-3 text-brand-slate">
                  <ShoppingBag className="w-10 h-10 text-brand-ivory-muted" strokeWidth={1} />
                  <p className="font-body text-sm">Your order is empty</p>
                  <p className="font-body text-xs text-brand-slate-light">
                    Browse the menu to add items
                  </p>
                </div>
              ) : (
                <>
                  {/* Line items */}
                  <div className="space-y-1">
                    {items.map(({ menuItem, quantity }) => (
                      <div
                        key={menuItem.id}
                        className="flex items-center gap-3 py-3 border-b border-brand-ivory-muted last:border-0"
                      >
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

                        <span className="font-body font-semibold text-sm text-brand-charcoal w-16 text-right shrink-0">
                          {formatPrice(menuItem.price * quantity, currency)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Table / Suite & Special Notes */}
                  <div className="space-y-3 pt-2 border-t border-brand-ivory-muted">
                    <div>
                      <label className="flex items-center gap-1.5 text-xs font-body font-medium text-brand-charcoal mb-1.5">
                        <MapPin className="w-3.5 h-3.5" style={{ color: primary }} />
                        {branding.tablePrefix} Number
                      </label>
                      <input
                        type="text"
                        value={tableInput}
                        onChange={(e) => setTableInput(e.target.value)}
                        placeholder={`e.g. ${branding.tablePrefix} 12`}
                        className="w-full border border-brand-ivory-muted rounded-xl px-3.5 py-2.5 text-sm font-body text-brand-charcoal bg-brand-ivory/40 focus:outline-none focus:ring-2 focus:ring-brand-gold/40 focus:border-brand-gold"
                      />
                    </div>

                    <div>
                      <label className="flex items-center gap-1.5 text-xs font-body font-medium text-brand-slate mb-1.5">
                        <MessageSquare className="w-3.5 h-3.5" />
                        Special Requests (optional)
                      </label>
                      <textarea
                        rows={2}
                        value={guestNotes}
                        onChange={(e) => setGuestNotes(e.target.value)}
                        placeholder="Allergies, dietary notes, or cooking preference..."
                        className="w-full border border-brand-ivory-muted rounded-xl px-3.5 py-2 text-xs font-body text-brand-charcoal bg-brand-ivory/40 focus:outline-none focus:ring-2 focus:ring-brand-gold/40 focus:border-brand-gold resize-none"
                      />
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Footer — totals & CTA */}
            {!confirmedOrder && items.length > 0 && (
              <div className="px-5 pb-8 pt-3 border-t border-brand-ivory-muted space-y-3 bg-white">
                {errorMsg && (
                  <p className="text-xs font-body text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {errorMsg}
                  </p>
                )}

                <div className="flex items-center justify-between">
                  <span className="font-body text-sm text-brand-slate">Subtotal</span>
                  <span className="font-body font-semibold text-base text-brand-charcoal">
                    {formatPrice(totalPrice, currency)}
                  </span>
                </div>
                <p className="text-[10px] text-brand-slate-light font-body">
                  Taxes & service charge will be added to your bill
                </p>

                <Button
                  variant="primary"
                  size="lg"
                  loading={isSubmitting}
                  className="w-full rounded-xl text-sm"
                  onClick={handlePlaceOrder}
                >
                  Place Order
                  <ChevronRight className="w-4 h-4" />
                </Button>

                <button
                  onClick={clearCart}
                  disabled={isSubmitting}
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
