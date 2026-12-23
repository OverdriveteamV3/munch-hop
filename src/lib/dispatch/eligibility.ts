import { walkingRouteBlocks, streetBlocksBetween } from "@/lib/dispatch/blocks";
import type { GeoPoint } from "@/types/maps-providers";
import type { MapsProviderBundle } from "@/types/maps-providers";

export type EligibilityFailureCode =
  | "zone_inactive"
  | "customer_outside_zone"
  | "merchant_outside_zone"
  | "merchant_closed"
  | "merchant_unavailable"
  | "outside_hours"
  | "route_over_limit"
  | "no_couriers";

export interface DeliveryEligibilityInput {
  customerAddress: string;
  merchantId: string;
  merchantAddress: string;
  merchantOpen: boolean;
  merchantStoreOpen: boolean;
  zoneActive: boolean;
  maxWalkingRouteBlocks: number;
  onlineCouriers: number;
  nowIso: string;
  merchantHoursOpen: boolean;
  maps: MapsProviderBundle;
  merchantPoint?: GeoPoint;
  customerPoint?: GeoPoint;
}

export interface DeliveryEligibilityResult {
  eligible: boolean;
  failureCode?: EligibilityFailureCode;
  userMessage?: string;
  walkingRouteBlocks?: number;
  estimatedDeliveryMinutes?: number;
  customerPoint?: GeoPoint;
  merchantPoint?: GeoPoint;
}

export async function checkDeliveryEligibility(
  input: DeliveryEligibilityInput,
): Promise<DeliveryEligibilityResult> {
  if (!input.zoneActive) {
    return fail("zone_inactive", "Delivery is paused in this neighborhood right now.");
  }
  if (!input.merchantOpen || !input.merchantStoreOpen) {
    return fail("merchant_unavailable", "This store is not accepting orders.");
  }
  if (!input.merchantHoursOpen) {
    return fail("outside_hours", "This store is outside operating hours.");
  }
  if (input.onlineCouriers <= 0) {
    return fail("no_couriers", "No couriers are online in this zone — try again shortly.");
  }

  const customer =
    input.customerPoint ??
    (await input.maps.geocoding.geocode(input.customerAddress)).point;
  const merchant =
    input.merchantPoint ??
    (await input.maps.geocoding.geocode(input.merchantAddress)).point;

  const fence = {
    id: "active-zone",
    label: "Active zone",
    center: { lat: 40.7557, lng: -73.8831 },
    maxWalkingRouteBlocks: input.maxWalkingRouteBlocks,
  };
  const customerFence = await input.maps.geofence.validatePoint(customer, fence);
  if (!customerFence.inside) {
    return fail(
      "customer_outside_zone",
      customerFence.reason ??
        "Your address is outside our walking delivery area for this neighborhood.",
    );
  }
  const merchantFence = await input.maps.geofence.validatePoint(merchant, fence);
  if (!merchantFence.inside) {
    return fail(
      "merchant_outside_zone",
      "This merchant is outside the active delivery zone.",
    );
  }

  const leg = await input.maps.walking.walkingRoute(merchant, customer);
  if (leg.distanceStreetBlocks > input.maxWalkingRouteBlocks) {
    return fail(
      "route_over_limit",
      `Walking route is ~${leg.distanceStreetBlocks.toFixed(1)} blocks; we deliver within ${input.maxWalkingRouteBlocks} blocks in this zone.`,
    );
  }

  const estimatedDeliveryMinutes = Math.round(leg.durationSeconds / 60) + 8;

  return {
    eligible: true,
    walkingRouteBlocks: leg.distanceStreetBlocks,
    estimatedDeliveryMinutes,
    customerPoint: customer,
    merchantPoint: merchant,
  };
}

function fail(code: EligibilityFailureCode, userMessage: string): DeliveryEligibilityResult {
  return { eligible: false, failureCode: code, userMessage };
}

export function quickBlocksEstimate(from: GeoPoint, to: GeoPoint): number {
  return walkingRouteBlocks(streetBlocksBetween(from, to));
}