import { AdminDemoBanner } from "@/components/admin/AdminDemoBanner";
import { AppShell } from "@/components/layout/AppShell";
import type { ReactNode } from "react";

export const instant = false;

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <AppShell variant="admin">
      <AdminDemoBanner />
      {children}
    </AppShell>
  );
}