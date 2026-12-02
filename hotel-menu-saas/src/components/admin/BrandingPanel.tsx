/**
 * @file components/admin/BrandingPanel.tsx
 * @description White-Label Settings panel in the Admin Dashboard.
 *              Persists hotel identity, logo (URL or uploaded file), primary colour,
 *              currency, and table prefix to Neon PostgreSQL with live preview.
 */

"use client";

import { useState, useEffect, ChangeEvent } from "react";
import { motion } from "framer-motion";
import { Save, RefreshCw, Palette, Type, Globe, Upload } from "lucide-react";
import { useBranding } from "@/context/BrandingContext";
import { Button } from "@/components/ui/Button";
import { defaultBranding } from "@/lib/data";
import { compressImageFile, formatPrice } from "@/lib/utils";

export function BrandingPanel() {
  const { branding, saveBranding } = useBranding();
  const [draft, setDraft] = useState({ ...branding });
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDraft({ ...branding });
  }, [branding]);

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    const res = await saveBranding(draft);
    setSaving(false);

    if (!res.ok) {
      setError(res.error || "Unable to save settings.");
      return;
    }

    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleReset = async () => {
    setDraft({ ...defaultBranding });
    setSaving(true);
    setError(null);
    const res = await saveBranding(defaultBranding);
    setSaving(false);
    if (!res.ok) {
      setError(res.error || "Unable to reset settings.");
    }
  };

  const handleLogoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    try {
      const compressed = await compressImageFile(file, 400, 0.85);
      setDraft((prev) => ({ ...prev, logoUrl: compressed }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to read logo file.");
    } finally {
      e.target.value = "";
    }
  };

  const inputCls =
    "w-full border border-brand-ivory-muted rounded-lg px-3.5 py-2.5 text-sm font-body text-brand-charcoal bg-white focus:outline-none focus:ring-2 focus:ring-brand-gold/40 focus:border-brand-gold transition-all";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      {/* ── Settings Form ──────────────────────────────────────────── */}
      <div className="lg:col-span-3 space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl border border-brand-ivory-muted shadow-card p-6 space-y-4"
        >
          <div className="flex items-center gap-2 mb-1">
            <Type className="w-4 h-4 text-brand-gold" />
            <h3 className="font-body font-semibold text-sm text-brand-charcoal">
              Hotel Identity
            </h3>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-body font-medium text-brand-slate mb-1.5">
                Hotel Name
              </label>
              <input
                className={inputCls}
                value={draft.hotelName}
                onChange={(e) => setDraft({ ...draft, hotelName: e.target.value })}
                placeholder="The Grand Lumière"
              />
            </div>
            <div>
              <label className="block text-xs font-body font-medium text-brand-slate mb-1.5">
                Tagline
              </label>
              <input
                className={inputCls}
                value={draft.tagline}
                onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
                placeholder="A Culinary Journey Beyond Compare"
              />
            </div>

            <div>
              <label className="block text-xs font-body font-medium text-brand-slate mb-1.5">
                Hotel Logo{" "}
                <span className="text-brand-slate-light font-normal">
                  (upload an image or paste URL)
                </span>
              </label>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-brand-charcoal text-brand-ivory text-xs font-body font-medium cursor-pointer hover:bg-brand-charcoal-light transition-colors">
                  <Upload className="w-3.5 h-3.5 text-brand-gold" />
                  Upload Logo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </label>
                {draft.logoUrl && (
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, logoUrl: "" })}
                    className="text-xs font-body text-red-600 hover:underline"
                  >
                    Remove logo
                  </button>
                )}
              </div>
              <input
                className={inputCls}
                value={draft.logoUrl.startsWith("data:") ? "" : draft.logoUrl}
                onChange={(e) => setDraft({ ...draft, logoUrl: e.target.value })}
                placeholder={
                  draft.logoUrl.startsWith("data:")
                    ? "Uploaded custom logo active (or paste URL to replace)"
                    : "https://example.com/logo.png"
                }
              />
            </div>

            <div>
              <label className="block text-xs font-body font-medium text-brand-slate mb-1.5">
                Table Prefix
              </label>
              <input
                className={inputCls}
                value={draft.tablePrefix}
                onChange={(e) => setDraft({ ...draft, tablePrefix: e.target.value })}
                placeholder="Table / Suite / Villa"
              />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl border border-brand-ivory-muted shadow-card p-6 space-y-4"
        >
          <div className="flex items-center gap-2 mb-1">
            <Palette className="w-4 h-4 text-brand-gold" />
            <h3 className="font-body font-semibold text-sm text-brand-charcoal">
              Theme &amp; Locale
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-body font-medium text-brand-slate mb-1.5">
                Primary Accent Colour
              </label>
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

            <div>
              <label className="block text-xs font-body font-medium text-brand-slate mb-1.5">
                Currency
              </label>
              <select
                className={inputCls}
                value={draft.currency}
                onChange={(e) => setDraft({ ...draft, currency: e.target.value })}
              >
                {[
                  "USD",
                  "EUR",
                  "GBP",
                  "LKR",
                  "AED",
                  "SGD",
                  "JPY",
                  "INR",
                  "THB",
                  "CHF",
                ].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </motion.div>

        {error && (
          <p className="text-xs font-body text-red-600 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
            {error}
          </p>
        )}

        <div className="flex items-center gap-3">
          <Button variant="primary" size="md" onClick={handleSave} loading={saving}>
            <Save className="w-4 h-4" />
            {savedNotice ? "Saved to Database!" : "Save Changes"}
          </Button>
          <Button variant="ghost" size="md" onClick={handleReset} disabled={saving}>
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
          <p className="font-body text-xs font-medium text-brand-slate mb-4 uppercase tracking-wider">
            Live Preview
          </p>

          <div className="bg-brand-charcoal rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2.5">
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center border overflow-hidden shrink-0"
                style={{ borderColor: `${draft.primaryColor}60` }}
              >
                {draft.logoUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={draft.logoUrl}
                    alt="Hotel logo preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Globe className="w-4 h-4" style={{ color: draft.primaryColor }} />
                )}
              </div>
              <div className="min-w-0">
                <p className="font-display text-xs text-white leading-tight line-clamp-1">
                  {draft.hotelName || "Hotel Name"}
                </p>
                <p
                  className="font-body text-[9px] tracking-wider uppercase"
                  style={{ color: `${draft.primaryColor}99` }}
                >
                  Fine Dining · {draft.tablePrefix} 1
                </p>
              </div>
            </div>

            <div
              className="h-px w-full"
              style={{ background: `${draft.primaryColor}30` }}
            />

            <p className="font-display text-[11px] text-white/80 leading-snug line-clamp-2">
              {draft.tagline || "Your tagline here"}
            </p>

            <div className="bg-white/10 rounded-lg px-3 py-2.5 flex items-center justify-between">
              <p className="font-body text-xs text-white">Sample Dish Name</p>
              <div
                className="text-xs font-bold font-body px-2 py-0.5 rounded"
                style={{ color: draft.primaryColor }}
              >
                {formatPrice(24, draft.currency)}
              </div>
            </div>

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
