import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // ── Brand Palette ────────────────────────────────────────────────
      colors: {
        brand: {
          // Deep Charcoal – primary background & text
          charcoal: {
            DEFAULT: "#1C1C1E",
            light: "#2C2C2E",
            muted: "#3A3A3C",
          },
          // Champagne Gold – accent, borders, highlights
          gold: {
            DEFAULT: "#C9A96E",
            light: "#E4C99A",
            dark: "#A07840",
          },
          // Soft Ivory White – backgrounds & surfaces
          ivory: {
            DEFAULT: "#FAF8F4",
            dark: "#F0EDE6",
            muted: "#E5E1D8",
          },
          // Slate for admin surfaces
          slate: {
            DEFAULT: "#6B7280",
            light: "#9CA3AF",
          },
        },
      },
      // ── Premium Typography ───────────────────────────────────────────
      fontFamily: {
        display: ["var(--font-playfair)", "Georgia", "serif"],
        body: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      // ── Refined Spacing & Sizing ────────────────────────────────────
      maxWidth: {
        mobile: "430px",
      },
      // ── Luxurious Box Shadows ────────────────────────────────────────
      boxShadow: {
        card: "0 4px 24px rgba(0,0,0,0.08), 0 1px 3px rgba(0,0,0,0.04)",
        "card-hover":
          "0 12px 48px rgba(0,0,0,0.14), 0 4px 12px rgba(0,0,0,0.08)",
        gold: "0 0 0 1px rgba(201,169,110,0.4), 0 4px 24px rgba(201,169,110,0.15)",
        "inner-gold": "inset 0 1px 0 rgba(201,169,110,0.3)",
      },
      // ── Custom Animations ────────────────────────────────────────────
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        shimmer: "shimmer 2.4s linear infinite",
        "fade-up": "fade-up 0.5s ease-out both",
      },
    },
  },
  plugins: [],
};

export default config;
