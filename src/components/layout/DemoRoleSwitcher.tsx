"use client";

import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { homeForVariant } from "@/config/navigation";
import type { DemoRole } from "@/stores/use-demo-session-store";
import { useDemoSessionStore } from "@/stores/use-demo-session-store";
import type { Role } from "@/types/domain";
import { useRouter } from "next/navigation";

const roleOptions: { value: DemoRole; label: string; note: string }[] = [
  { value: "customer", label: "Customer", note: "Shop neighborhood stores" },
  { value: "courier", label: "Courier", note: "Delivery workforce" },
  { value: "auditor", label: "Auditor", note: "Inventory audits" },
  { value: "merchant", label: "Merchant", note: "Store operations" },
  { value: "admin", label: "Admin", note: "Platform control" },
];

function routeForRole(role: Role): string {
  switch (role) {
    case "customer":
      return homeForVariant("customer");
    case "courier":
    case "auditor":
      return homeForVariant("workforce");
    case "merchant":
      return homeForVariant("merchant");
    case "admin":
      return homeForVariant("admin");
  }
}

export function DemoRoleSwitcher() {
  const router = useRouter();
  const demoRole = useDemoSessionStore((s) => s.demoRole);
  const setDemoRole = useDemoSessionStore((s) => s.setDemoRole);

  return (
    <div className="flex max-w-[220px] flex-col gap-1">
      <div className="flex items-center gap-2">
        <Badge
          variant="outline"
          className="border-mh-warning/40 bg-amber-50 text-[10px] uppercase tracking-wide text-mh-warning"
        >
          Demo only
        </Badge>
        <span className="text-xs text-muted-foreground">Role preview</span>
      </div>
      <Select
        value={demoRole}
        onValueChange={(value) => {
          const role = value as DemoRole;
          setDemoRole(role);
          router.push(routeForRole(role));
        }}
      >
        <SelectTrigger className="h-11 w-full min-h-[44px] bg-mh-surface">
          <SelectValue placeholder="Select role" />
        </SelectTrigger>
        <SelectContent align="end">
          {roleOptions.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              <span className="font-medium">{opt.label}</span>
              <span className="ml-2 text-xs text-muted-foreground">{opt.note}</span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p className="text-[11px] leading-snug text-muted-foreground">
        Not production auth. For local previews only.
      </p>
    </div>
  );
}