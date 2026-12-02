/**
 * @file lib/utils.ts
 * @description Shared utility functions for className merging, currency formatting, etc.
 */

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merges Tailwind classes safely, resolving conflicts with tailwind-merge */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Formats a price value with the given currency symbol */
export function formatPrice(amount: number, currency: string = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/** Returns a short prep-time label, e.g. "~15 min" */
export function formatPrepTime(minutes?: number): string | null {
  if (!minutes) return null;
  return `~${minutes} min`;
}

/** Returns a colour for a given dietary tag badge */
export const tagColours: Record<string, string> = {
  Vegan: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Vegetarian: "bg-green-50 text-green-700 border-green-200",
  "Gluten-Free": "bg-amber-50 text-amber-700 border-amber-200",
  "Dairy-Free": "bg-sky-50 text-sky-700 border-sky-200",
  "Contains Nuts": "bg-orange-50 text-orange-700 border-orange-200",
  Spicy: "bg-red-50 text-red-700 border-red-200",
  "Chef's Special": "bg-violet-50 text-violet-700 border-violet-200",
  Signature: "bg-yellow-50 text-yellow-800 border-yellow-300",
};
