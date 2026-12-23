"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { deliveryZones } from "@/services/demo";
import { distanceDisclaimer } from "@/services/demo/jackson-heights-catalog";
import { useCustomerLocationStore } from "@/stores/use-customer-location-store";
import { ChevronDown, MapPin } from "lucide-react";

const savedAddresses = [
  "37-12 82nd St, Jackson Heights, NY",
  "81-04 37th Ave, Jackson Heights, NY",
  "35-20 Leverich St, Jackson Heights, NY",
];

export function CustomerAddressMenu() {
  const deliveryAddress = useCustomerLocationStore((s) => s.deliveryAddress);
  const zoneId = useCustomerLocationStore((s) => s.zoneId);
  const setDeliveryAddress = useCustomerLocationStore((s) => s.setDeliveryAddress);
  const setZoneId = useCustomerLocationStore((s) => s.setZoneId);
  const zone = deliveryZones.find((z) => z.id === zoneId) ?? deliveryZones[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="inline-flex max-w-full min-h-[44px] w-full items-center gap-2 rounded-full border border-border bg-mh-surface px-4 py-2 text-left text-sm shadow-sm outline-none transition-shadow hover:shadow-md">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-mh-primary-soft">
          <MapPin className="h-4 w-4 text-mh-primary" />
        </span>
        <span className="min-w-0 flex-1 truncate font-semibold text-mh-text">
          {deliveryAddress}
        </span>
        <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-80">
        <p className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
          Delivery addresses
        </p>
        {savedAddresses.map((addr) => (
          <DropdownMenuItem key={addr} onClick={() => setDeliveryAddress(addr)}>
            {addr}
          </DropdownMenuItem>
        ))}
        <p className="mt-2 border-t border-border px-2 py-1.5 text-xs font-medium text-muted-foreground">
          Zone · {zone?.name}
        </p>
        {deliveryZones.map((z) => (
          <DropdownMenuItem key={z.id} onClick={() => setZoneId(z.id)}>
            {z.name} — {z.radiusBlocks}-block demo radius
          </DropdownMenuItem>
        ))}
        <p className="px-2 pb-2 text-[10px] leading-snug text-muted-foreground">
          {distanceDisclaimer}
        </p>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}