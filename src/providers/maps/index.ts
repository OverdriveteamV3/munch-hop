import { createMockMapsProvider } from "@/providers/maps/mock-maps-provider";
import { createGoogleMapsProvider } from "@/providers/maps/google-maps-adapter";
import { createMapboxProvider } from "@/providers/maps/mapbox-adapter";
import type { MapsProviderBundle } from "@/types/maps-providers";

export type MapsBackend = "mock" | "google" | "mapbox";

export function getMapsProvider(backend: MapsBackend = "mock"): MapsProviderBundle {
  if (backend === "google") {
    return createGoogleMapsProvider(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY);
  }
  if (backend === "mapbox") {
    return createMapboxProvider(process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN);
  }
  return createMockMapsProvider();
}

export const demoMapsProvider = createMockMapsProvider();