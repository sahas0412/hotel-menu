/**
 * @file app/layout.tsx
 * @description Root layout — loads premium Google Fonts (Playfair Display + Inter),
 *              injects global CSS, and wraps the app in shared Context providers.
 */

import type { Metadata } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { BrandingProvider } from "@/context/BrandingContext";

// ── Fonts ────────────────────────────────────────────────────────────────────

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  weight: ["300", "400", "500", "600"],
});

// ── Metadata ─────────────────────────────────────────────────────────────────

export const metadata: Metadata = {
  title: "The Grand Lumière — Digital Menu",
  description: "An ultra-premium QR digital menu experience for distinguished guests.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#1C1C1E",
};

// ── Layout ───────────────────────────────────────────────────────────────────

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${playfair.variable} ${inter.variable}`}>
      <body className="bg-brand-ivory font-body antialiased">
        {/* Global context providers */}
        <BrandingProvider>
          <CartProvider>
            {children}
          </CartProvider>
        </BrandingProvider>
      </body>
    </html>
  );
}
