/** Map / routing provider contracts — swap mock vs Google/Mapbox in production. */

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface GeocodingResult {
  point: GeoPoint;
  formattedAddress: string;
  neighborhoodLabel?: string;
  provider: string;
}

export interface RouteLeg {
  distanceMeters: number;
  /** Walking-oriented street blocks — not a fixed geographic conversion */
  distanceStreetBlocks: number;
  durationSeconds: number;
  polylineDemo?: string;
}

export interface GeofencePolygon {
  id: string;
  label: string;
  /** Percent or lat/lng ring — demo uses center + max blocks */
  center: GeoPoint;
  maxWalkingRouteBlocks: number;
}

export interface GeofenceValidationResult {
  inside: boolean;
  reason?: string;
  distanceToBoundaryBlocks?: number;
}

export interface LocationUpdate {
  workerId: string;
  point: GeoPoint;
  recordedAt: string;
  accuracyMeters: number;
  simulated: boolean;
}

export interface GeocodingProvider {
  geocode(address: string): Promise<GeocodingResult>;
}

export interface WalkingRouteProvider {
  walkingRoute(from: GeoPoint, to: GeoPoint): Promise<RouteLeg>;
}

export interface BicycleRouteProvider {
  bicycleRoute(from: GeoPoint, to: GeoPoint): Promise<RouteLeg>;
}

export interface RouteDistanceProvider {
  routeDistance(leg: RouteLeg): number;
}

export interface TravelTimeProvider {
  estimatedTravelTime(leg: RouteLeg, mode: "walking" | "bicycle"): number;
}

export interface LocationUpdatesProvider {
  /** Subscribe to location ticks for an active session only */
  subscribe(
    workerId: string,
    onUpdate: (update: LocationUpdate) => void,
  ): () => void;
}

export interface GeofenceValidator {
  validatePoint(point: GeoPoint, fence: GeofencePolygon): Promise<GeofenceValidationResult>;
}

export interface MapsProviderBundle {
  geocoding: GeocodingProvider;
  walking: WalkingRouteProvider;
  bicycle: BicycleRouteProvider;
  distance: RouteDistanceProvider;
  travelTime: TravelTimeProvider;
  locationUpdates: LocationUpdatesProvider;
  geofence: GeofenceValidator;
  providerLabel: string;
}