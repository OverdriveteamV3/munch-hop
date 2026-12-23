import { AppShell } from "@/components/layout/AppShell";
import type { ReactNode } from "react";

export default function WorkforceLayout({ children }: { children: ReactNode }) {
  return <AppShell variant="workforce">{children}</AppShell>;
}