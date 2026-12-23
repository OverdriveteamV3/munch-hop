import { createMockMapsProvider } from "@/providers/maps/mock-maps-provider";
import type { MapsProviderBundle } from "@/types/maps-providers";

/**
 * Production adapter placeholder for Mapbox.
 * Without `MAPBOX_ACCESS_TOKEN`, falls back to the simulated demo provider.
 */
export function createMapboxProvider(accessToken?: string): MapsProviderBundle {
  if (!accessToken) {
    return createMockMapsProvider();
  }
  return {
    ...createMockMapsProvider(),
    providerLabel: "Mapbox (token required — demo fallback active)",
  };
}