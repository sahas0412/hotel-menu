/**
 * @file app/page.tsx
 * @description Root destination for guests scanning a QR code or visiting the domain.
 *              Renders the Guest Digital Menu directly with zero links to the Admin Portal.
 */

import { Suspense } from "react";
import { GuestMenuView } from "@/components/menu/GuestMenuView";
import { getBranding, getMenuItems } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [items, branding] = await Promise.all([getMenuItems(), getBranding()]);

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-brand-ivory flex items-center justify-center text-xs font-body text-brand-slate">
          Loading menu...
        </div>
      }
    >
      <GuestMenuView initialItems={items} initialBranding={branding} />
    </Suspense>
  );
}
