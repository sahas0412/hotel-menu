/**
 * @file app/page.tsx
 * @description Landing / home page. Redirects guests to the menu
 *              and shows admin portal entry links. Acts as the QR code target.
 */

import Link from "next/link";
import { UtensilsCrossed, Settings, QrCode, Star } from "lucide-react";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-brand-charcoal flex flex-col items-center justify-center p-8">
      {/* ── Decorative star pattern ─────────────────────────────── */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <Star
            key={i}
            className="absolute text-brand-gold/10"
            style={{
              top: `${10 + i * 15}%`,
              left: `${5 + i * 16}%`,
              width: `${24 + i * 8}px`,
              height: `${24 + i * 8}px`,
              transform: `rotate(${i * 30}deg)`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 text-center max-w-md mx-auto space-y-8">
        {/* Logo mark */}
        <div className="flex flex-col items-center gap-3">
          <div className="w-20 h-20 rounded-full border border-brand-gold/40 flex items-center justify-center">
            <UtensilsCrossed className="w-9 h-9 text-brand-gold" strokeWidth={1.5} />
          </div>
          <div>
            <h1 className="font-display text-3xl text-brand-ivory tracking-wide">
              The Grand Lumière
            </h1>
            <p className="text-brand-gold/70 text-sm mt-1 font-body tracking-widest uppercase">
              Digital Menu Platform
            </p>
          </div>
        </div>

        {/* Gold divider */}
        <div className="flex items-center gap-4">
          <div className="flex-1 h-px bg-brand-gold/20" />
          <div className="w-1.5 h-1.5 rounded-full bg-brand-gold/50" />
          <div className="flex-1 h-px bg-brand-gold/20" />
        </div>

        {/* CTAs */}
        <div className="space-y-4">
          <Link
            href="/menu"
            className="flex items-center justify-center gap-3 w-full py-4 px-8 bg-brand-gold text-brand-charcoal font-body font-semibold text-sm tracking-wider uppercase rounded-sm hover:bg-brand-gold-light transition-all duration-300 shadow-gold"
          >
            <QrCode className="w-4 h-4" />
            View Digital Menu
          </Link>

          <Link
            href="/admin"
            className="flex items-center justify-center gap-3 w-full py-3.5 px-8 border border-brand-gold/30 text-brand-gold font-body font-medium text-sm tracking-wider uppercase rounded-sm hover:bg-brand-gold/10 transition-all duration-300"
          >
            <Settings className="w-4 h-4" />
            Admin Dashboard
          </Link>
        </div>

        <p className="text-brand-charcoal-muted text-xs font-body tracking-wide">
          Scan the QR code at your table to access the menu
        </p>
      </div>
    </main>
  );
}
