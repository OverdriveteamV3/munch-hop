import { CustomerAppShell } from "@/components/customer/layout/CustomerAppShell";
import { AddToCartProvider } from "@/components/providers/add-to-cart-provider";
import type { ReactNode } from "react";

export default function CustomerLayout({ children }: { children: ReactNode }) {
  return (
    <AddToCartProvider>
      <CustomerAppShell>{children}</CustomerAppShell>
    </AddToCartProvider>
  );
}