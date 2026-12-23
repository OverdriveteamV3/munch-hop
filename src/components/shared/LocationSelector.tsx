"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { deliveryZones } from "@/services/demo";
import { distanceDisclaimer } from "@/services/demo/jackson-heights-catalog";
import { readJson, storageKeys, writeJson } from "@/lib/storage";
import { MapPin } from "lucide-react";
import { useState } from "react";

export function LocationSelector() {
  const [zoneId, setZoneId] = useState(() =>
    readJson(storageKeys.deliveryLocation, deliveryZones[0]?.id ?? ""),
  );

  const zone =
    deliveryZones.find((z) => z.id === zoneId) ?? deliveryZones[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="inline-flex h-11 min-h-[44px] max-w-[220px] items-center justify-start gap-2 rounded-xl border border-border bg-mh-surface px-3 text-sm font-medium outline-none hover:bg-muted">
        <MapPin className="h-4 w-4 shrink-0 text-mh-primary" />
        <span className="truncate text-left">{zone?.name ?? "Delivery zone"}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56">
        {deliveryZones.map((z) => (
          <DropdownMenuItem
            key={z.id}
            onClick={() => {
              setZoneId(z.id);
              writeJson(storageKeys.deliveryLocation, z.id);
            }}
          >
            <div>
              <p className="font-medium">{z.name}</p>
              <p className="text-xs text-muted-foreground">
                {z.radiusBlocks}-block demo radius · {distanceDisclaimer}
              </p>
            </div>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}