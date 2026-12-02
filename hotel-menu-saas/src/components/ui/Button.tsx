/**
 * @file components/ui/Button.tsx
 * @description Reusable button with three variants: primary (gold fill),
 *              outline (gold border), and ghost. Used across guest & admin UIs.
 */

"use client";

import { cn } from "@/lib/utils";
import { ButtonHTMLAttributes, forwardRef } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", size = "md", loading, className, children, disabled, ...props }, ref) => {
    const base =
      "inline-flex items-center justify-center gap-2 font-body font-medium tracking-wide transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed rounded-sm";

    const variants = {
      primary:
        "bg-brand-gold text-brand-charcoal hover:bg-brand-gold-light active:scale-[0.98] shadow-gold",
      outline:
        "border border-brand-gold/40 text-brand-charcoal hover:bg-brand-gold/10 hover:border-brand-gold",
      ghost:
        "text-brand-charcoal-muted hover:text-brand-charcoal hover:bg-brand-ivory-dark",
      danger:
        "bg-red-50 text-red-700 border border-red-200 hover:bg-red-100",
    };

    const sizes = {
      sm: "text-xs px-3 py-1.5",
      md: "text-sm px-5 py-2.5",
      lg: "text-sm px-7 py-3.5 tracking-wider uppercase",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(base, variants[variant], sizes[size], className)}
        {...props}
      >
        {loading && (
          <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
