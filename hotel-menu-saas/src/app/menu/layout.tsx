/**
 * @file app/menu/layout.tsx
 * @description Layout for the /menu route — no extra wrappers needed,
 *              providers are already in the root layout.
 *              Reserved for future per-route metadata (dynamic hotel name).
 */

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Digital Menu — The Grand Lumière",
  description: "Browse our exquisite menu and place your order.",
};

export default function MenuLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
