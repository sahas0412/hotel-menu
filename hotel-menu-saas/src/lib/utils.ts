/**
 * @file lib/utils.ts
 * @description Shared utility functions for className merging, currency formatting,
 *              relative timestamps, and client-side image compression.
 */

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merges Tailwind classes safely, resolving conflicts with tailwind-merge */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Formats a price value with the given currency symbol */
export function formatPrice(amount: number, currency: string = "USD"): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const hasDecimals = Math.round(safeAmount * 100) % 100 !== 0;

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
      minimumFractionDigits: hasDecimals ? 2 : 0,
      maximumFractionDigits: hasDecimals ? 2 : 0,
    }).format(safeAmount);
  } catch {
    return `${currency} ${safeAmount.toFixed(hasDecimals ? 2 : 0)}`;
  }
}

/** Returns a short prep-time label, e.g. "~15 min" */
export function formatPrepTime(minutes?: number): string | null {
  if (!minutes) return null;
  return `~${minutes} min`;
}

/** Human-readable relative time for live orders */
export function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const seconds = Math.max(0, Math.floor(diffMs / 1000));
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return new Date(isoDate).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

/** Resizes and compresses an uploaded image File into a compact JPEG data URL */
export async function compressImageFile(
  file: File,
  maxDimension: number = 900,
  quality: number = 0.82
): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please select an image file (JPG, PNG, or WebP).");
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read image file."));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error("Invalid image format."));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas is unavailable in this browser."));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL("image/jpeg", quality);
        resolve(compressed);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

/** Fallback placeholder image when a photo fails or is empty */
export const FALLBACK_FOOD_IMAGE =
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&q=80";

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
