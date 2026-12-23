import { createMockMapsProvider } from "@/providers/maps/mock-maps-provider";
import type { MapsProviderBundle } from "@/types/maps-providers";

/**
 * Production adapter placeholder for Google Maps Platform.
 * Without `GOOGLE_MAPS_API_KEY`, falls back to the simulated demo provider.
 */
export function createGoogleMapsProvider(apiKey?: string): MapsProviderBundle {
  if (!apiKey) {
    return createMockMapsProvider();
  }
  return {
    ...createMockMapsProvider(),
    providerLabel: "Google Maps (credentials required — demo fallback active)",
  };
}