/**
 * @file components/admin/AdminLoginGate.tsx
 * @description Luxury password-protected login screen for `/admin` so guests
 *              cannot open the management panel or modify prices/menu items.
 */

"use client";

import { useState, FormEvent } from "react";
import { motion } from "framer-motion";
import { Lock, UtensilsCrossed, Eye, EyeOff, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useBranding } from "@/context/BrandingContext";

interface AdminLoginGateProps {
  onSuccess: () => void;
}

export function AdminLoginGate({ onSuccess }: AdminLoginGateProps) {
  const { branding } = useBranding();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Invalid password.");
        return;
      }

      onSuccess();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-charcoal flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-brand-ivory-muted p-8 space-y-6"
      >
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-brand-charcoal flex items-center justify-center border border-brand-gold/40">
            <UtensilsCrossed className="w-6 h-6 text-brand-gold" strokeWidth={1.5} />
          </div>
          <div>
            <p className="font-body text-[10px] tracking-[0.25em] uppercase text-brand-gold-dark font-semibold">
              Staff & F&amp;B Management
            </p>
            <h1 className="font-display text-2xl text-brand-charcoal mt-1">
              {branding.hotelName}
            </h1>
            <p className="font-body text-xs text-brand-slate mt-1">
              Sign in to manage menu items, prices, photos, QR links, and live orders.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-body font-medium text-brand-charcoal mb-1.5">
              Administrator Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-brand-slate absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                autoFocus
                required
                className="w-full pl-10 pr-10 py-3 text-sm font-body border border-brand-ivory-muted rounded-xl bg-brand-ivory/40 text-brand-charcoal focus:outline-none focus:ring-2 focus:ring-brand-gold/40 focus:border-brand-gold"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-slate hover:text-brand-charcoal"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="text-xs font-body text-red-600 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
              {error}
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={loading}
            className="w-full rounded-xl"
          >
            Sign In to Management Panel
            <ArrowRight className="w-4 h-4" />
          </Button>
        </form>

        <p className="text-[11px] text-brand-slate-light font-body text-center">
          Configured via <code className="bg-brand-ivory px-1.5 py-0.5 rounded">ADMIN_PASSWORD</code> environment variable.
        </p>
      </motion.div>
    </div>
  );
}
