/**
 * @file app/admin/layout.tsx
 * @description Layout for the /admin route.
 *              In production, add server-side auth guard here.
 */

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Dashboard — Hotel Menu SaaS",
  description: "Manage your hotel digital menu.",
  robots: "noindex, nofollow", // Keep admin out of search engines
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
