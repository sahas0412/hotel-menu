/**
 * @file components/admin/BrandingPanel.tsx
 * @description White-Label Settings panel in the Admin Dashboard.
 *              Hotel managers can update hotel name, tagline, logo URL,
 *              primary colour, currency, and table prefix — live preview included.
 */

"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Save, RefreshCw, Palette, Type, Globe } from "lucide-react";
import { useBranding } from "@/context/BrandingContext";
import { Button } from "@/components/ui/Button";
import { defaultBranding } from "@/lib/data";

export function BrandingPanel() {
  const { branding, updateBranding } = useBranding();
  const [draft, setDraft]            = useState({ ...branding });
  const [saved, setSaved]            = useState(false);

  const handleSave = () => {
    updateBranding(draft);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleReset = () => {
    setDraft({ ...defaultBranding });
    updateBranding(defaultBranding);
  };

  const inputCls =
    "w-full border border-brand-ivory-muted rounded-lg px-3.5 py-2.5 text-sm font-body text-brand-charcoal bg-white focus:outline-none focus:ring-2 focus:ring-brand-gold/40 focus:border-brand-gold transition-all";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      {/* ── Settings Form ──────────────────────────────────────────── */}
      <div className="lg:col-span-3 space-y-6">
        {/* Hotel Identity */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl border border-brand-ivory-muted shadow-card p-6 space-y-4"
        >
          <div className="flex items-center gap-2 mb-1">
            <Type className="w-4 h-4 text-brand-gold" />
            <h3 className="font-body font-semibold text-sm text-brand-charcoal">Hotel Identity</h3>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-body font-medium text-brand-slate mb-1.5">Hotel Name</label>
              <input className={inputCls} value={draft.hotelName} onChange={(e) => setDraft({ ...draft, hotelName: e.target.value })} placeholder="The Grand Lumière" />
            </div>
            <div>
              <label className="block text-xs font-body font-medium text-brand-slate mb-1.5">Tagline</label>
              <input className={inputCls} value={draft.tagline} onChange={(e) => setDraft({ ...draft, tagline: e.target.value })} placeholder="A Culinary Journey Beyond Compare" />
            </div>
            <div>
              <label className="block text-xs font-body font-medium text-brand-slate mb-1.5">Logo URL <span className="text-brand-slate-light font-normal">(leave blank for text logo)</span></label>
              <input className={inputCls} value={draft.logoUrl} onChange={(e) => setDraft({ ...draft, logoUrl: e.target.value })} placeholder="https://example.com/logo.png" />
            </div>
            <div>
              <label className="block text-xs font-body font-medium text-brand-slate mb-1.5">Table Prefix</label>
              <input className={inputCls} value={draft.tablePrefix} onChange={(e) => setDraft({ ...draft, tablePrefix: e.target.value })} placeholder="Table / Suite / Villa" />
            </div>
          </div>
        </motion.div>

        {/* Theme & Locale */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl border border-brand-ivory-muted shadow-card p-6 space-y-4"
        >
          <div className="flex items-center gap-2 mb-1">
            <Palette className="w-4 h-4 text-brand-gold" />
            <h3 className="font-body font-semibold text-sm text-brand-charcoal">Theme & Locale</h3>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Primary colour picker */}
            <div>
              <label className="block text-xs font-body font-medium text-brand-slate mb-1.5">Primary Accent Colour</label>
              <div className="flex items-center gap-2 border border-brand-ivory-muted rounded-lg px-3 py-2 bg-white">
                <input
                  type="color"
                  value={draft.primaryColor}
                  onChange={(e) => setDraft({ ...draft, primaryColor: e.target.value })}
                  className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent"
                />
                <span className="font-body text-xs text-brand-charcoal uppercase font-medium">
                  {draft.primaryColor}
                </span>
              </div>
            </div>

            {/* Currency selector */}
            <div>
              <label className="block text-xs font-body font-medium text-brand-slate mb-1.5">Currency</label>
              <select
                className={inputCls}
                value={draft.currency}
                onChange={(e) => setDraft({ ...draft, currency: e.target.value })}
              >
                {["USD", "EUR", "GBP", "AED", "SGD", "JPY", "INR", "THB", "CHF"].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
        </motion.div>

        {/* Save & Reset */}
        <div className="flex items-center gap-3">
          <Button variant="primary" size="md" onClick={handleSave} loading={saved}>
            <Save className="w-4 h-4" />
            {saved ? "Saved!" : "Save Changes"}
          </Button>
          <Button variant="ghost" size="md" onClick={handleReset}>
            <RefreshCw className="w-3.5 h-3.5" />
            Reset to Default
          </Button>
        </div>
      </div>

      {/* ── Live Preview Card ──────────────────────────────────────── */}
      <div className="lg:col-span-2">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15 }}
          className="bg-white rounded-2xl border border-brand-ivory-muted shadow-card p-6 sticky top-24"
        >
          <p className="font-body text-xs font-medium text-brand-slate mb-4 uppercase tracking-wider">Live Preview</p>

          {/* Mini menu header preview */}
          <div className="bg-brand-charcoal rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center border"
                style={{ borderColor: draft.primaryColor + "60" }}
              >
                <Globe className="w-4 h-4" style={{ color: draft.primaryColor }} />
              </div>
              <div>
                <p className="font-display text-xs text-white leading-tight line-clamp-1">
                  {draft.hotelName || "Hotel Name"}
                </p>
                <p className="font-body text-[9px] tracking-wider uppercase" style={{ color: draft.primaryColor + "99" }}>
                  Fine Dining
                </p>
              </div>
            </div>

            <div className="h-px w-full" style={{ background: `${draft.primaryColor}30` }} />

            <p className="font-display text-[11px] text-white/80 leading-snug line-clamp-2">
              {draft.tagline || "Your tagline here"}
            </p>

            {/* Fake menu item */}
            <div className="bg-white/10 rounded-lg px-3 py-2.5 flex items-center justify-between">
              <p className="font-body text-xs text-white">Sample Dish Name</p>
              <div
                className="text-xs font-bold font-body px-2 py-0.5 rounded"
                style={{ color: draft.primaryColor }}
              >
                $24
              </div>
            </div>

            {/* Fake add button */}
            <div
              className="w-full text-center text-[11px] font-body font-semibold py-2 rounded-lg tracking-wider uppercase"
              style={{ backgroundColor: draft.primaryColor, color: "#1C1C1E" }}
            >
              Add to Order
            </div>
          </div>

          <p className="font-body text-[10px] text-brand-slate-light text-center mt-3">
            Preview updates in real time as you edit
          </p>
        </motion.div>
      </div>
    </div>
  );
}
