/**
 * @file context/BrandingContext.tsx
 * @description Global white-label branding state.
 *              Admin Dashboard writes here; Guest Menu reads from here.
 */

"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import { HotelBranding } from "@/types";
import { defaultBranding } from "@/lib/data";

interface BrandingContextValue {
  branding: HotelBranding;
  updateBranding: (patch: Partial<HotelBranding>) => void;
}

const BrandingContext = createContext<BrandingContextValue | undefined>(undefined);

export function BrandingProvider({ children }: { children: React.ReactNode }) {
  const [branding, setBranding] = useState<HotelBranding>(defaultBranding);

  const updateBranding = useCallback((patch: Partial<HotelBranding>) => {
    setBranding((prev) => ({ ...prev, ...patch }));
  }, []);

  return (
    <BrandingContext.Provider value={{ branding, updateBranding }}>
      {children}
    </BrandingContext.Provider>
  );
}

export function useBranding(): BrandingContextValue {
  const ctx = useContext(BrandingContext);
  if (!ctx) throw new Error("useBranding must be used inside <BrandingProvider>");
  return ctx;
}
