import { streetBlocksBetween, walkingRouteBlocks } from "@/lib/dispatch/blocks";
import { geoForAddress } from "@/services/dispatch/geo-seed";
import type {
  BicycleRouteProvider,
  GeocodingProvider,
  GeocodingResult,
  GeofencePolygon,
  GeofenceValidationResult,
  GeoPoint,
  LocationUpdate,
  LocationUpdatesProvider,
  MapsProviderBundle,
  RouteDistanceProvider,
  RouteLeg,
  TravelTimeProvider,
  WalkingRouteProvider,
} from "@/types/maps-providers";

const SIMULATED_LABEL = "Munch Hop simulated maps (demo)";

class MockGeocoding implements GeocodingProvider {
  async geocode(address: string): Promise<GeocodingResult> {
    return {
      point: geoForAddress(address),
      formattedAddress: address,
      neighborhoodLabel: "Jackson Heights",
      provider: SIMULATED_LABEL,
    };
  }
}

class MockWalking implements WalkingRouteProvider {
  async walkingRoute(from: GeoPoint, to: GeoPoint): Promise<RouteLeg> {
    const straight = streetBlocksBetween(from, to);
    const blocks = walkingRouteBlocks(straight);
    const durationSeconds = Math.round(blocks * 105 + 120);
    const distanceMeters = Math.round(blocks * 78 + blocks * (blocks % 2) * 4);
    return {
      distanceMeters,
      distanceStreetBlocks: blocks,
      durationSeconds,
      polylineDemo: "simulated-walk",
    };
  }
}

class MockBicycle implements BicycleRouteProvider {
  async bicycleRoute(from: GeoPoint, to: GeoPoint): Promise<RouteLeg> {
    const walk = await new MockWalking().walkingRoute(from, to);
    return {
      ...walk,
      durationSeconds: Math.round(walk.durationSeconds * 0.55),
      polylineDemo: "simulated-bike",
    };
  }
}

class MockDistance implements RouteDistanceProvider {
  routeDistance(leg: RouteLeg): number {
    return leg.distanceMeters;
  }
}

class MockTravelTime implements TravelTimeProvider {
  estimatedTravelTime(leg: RouteLeg, mode: "walking" | "bicycle"): number {
    if (mode === "bicycle") return Math.round(leg.durationSeconds * 0.55);
    return leg.durationSeconds;
  }
}

const workerTimers = new Map<string, ReturnType<typeof setInterval>>();

class MockLocationUpdates implements LocationUpdatesProvider {
  subscribe(workerId: string, onUpdate: (update: LocationUpdate) => void): () => void {
    let tick = 0;
    const id = setInterval(() => {
      tick += 1;
      const base = geoForAddress("37-12 82nd St, Jackson Heights, NY");
      onUpdate({
        workerId,
        point: {
          lat: base.lat + Math.sin(tick / 3) * 0.0003,
          lng: base.lng + Math.cos(tick / 4) * 0.00025,
        },
        recordedAt: new Date().toISOString(),
        accuracyMeters: 18,
        simulated: true,
      });
    }, 4000);
    workerTimers.set(workerId, id);
    return () => {
      clearInterval(id);
      workerTimers.delete(workerId);
    };
  }
}

class MockGeofence {
  async validatePoint(
    point: GeoPoint,
    fence: GeofencePolygon,
  ): Promise<GeofenceValidationResult> {
    const blocks = streetBlocksBetween(point, fence.center);
    const routeBlocks = walkingRouteBlocks(blocks);
    if (routeBlocks <= fence.maxWalkingRouteBlocks) {
      return { inside: true, distanceToBoundaryBlocks: fence.maxWalkingRouteBlocks - routeBlocks };
    }
    return {
      inside: false,
      reason: `Outside ~${fence.maxWalkingRouteBlocks}-block walking service area (simulated).`,
      distanceToBoundaryBlocks: routeBlocks - fence.maxWalkingRouteBlocks,
    };
  }
}

export function createMockMapsProvider(): MapsProviderBundle {
  return {
    geocoding: new MockGeocoding(),
    walking: new MockWalking(),
    bicycle: new MockBicycle(),
    distance: new MockDistance(),
    travelTime: new MockTravelTime(),
    locationUpdates: new MockLocationUpdates(),
    geofence: new MockGeofence(),
    providerLabel: SIMULATED_LABEL,
  };
}