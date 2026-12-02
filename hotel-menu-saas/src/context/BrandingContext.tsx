/**
 * @file context/BrandingContext.tsx
 * @description Global white-label branding state backed by `/api/branding`.
 *              Admin Dashboard saves branding here; Guest Menu reads live updates automatically.
 */

"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from "react";
import { HotelBranding } from "@/types";
import { defaultBranding } from "@/lib/data";

interface BrandingContextValue {
  branding: HotelBranding;
  isLoading: boolean;
  updateBranding: (patch: Partial<HotelBranding>) => void;
  refreshBranding: () => Promise<void>;
  saveBranding: (next: HotelBranding) => Promise<{ ok: boolean; error?: string }>;
}

const BrandingContext = createContext<BrandingContextValue | undefined>(undefined);

export function BrandingProvider({ children }: { children: React.ReactNode }) {
  const [branding, setBranding] = useState<HotelBranding>(defaultBranding);
  const [isLoading, setIsLoading] = useState(true);

  const refreshBranding = useCallback(async () => {
    try {
      const res = await fetch("/api/branding", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (data?.branding) {
        setBranding(data.branding);
      }
    } catch {
      // Keep current branding if network fails
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshBranding();
  }, [refreshBranding]);

  const updateBranding = useCallback((patch: Partial<HotelBranding>) => {
    setBranding((prev) => ({ ...prev, ...patch }));
  }, []);

  const saveBranding = useCallback(async (next: HotelBranding) => {
    try {
      const res = await fetch("/api/branding", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data?.error || "Failed to save branding." };
      }
      if (data?.branding) {
        setBranding(data.branding);
      }
      return { ok: true };
    } catch {
      return { ok: false, error: "Network error while saving settings." };
    }
  }, []);

  return (
    <BrandingContext.Provider
      value={{ branding, isLoading, updateBranding, refreshBranding, saveBranding }}
    >
      {children}
    </BrandingContext.Provider>
  );
}

export function useBranding(): BrandingContextValue {
  const ctx = useContext(BrandingContext);
  if (!ctx) throw new Error("useBranding must be used inside <BrandingProvider>");
  return ctx;
}
