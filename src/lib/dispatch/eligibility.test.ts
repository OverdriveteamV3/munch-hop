import { describe, expect, it } from "vitest";
import { checkDeliveryEligibility } from "@/lib/dispatch/eligibility";
import { createMockMapsProvider } from "@/providers/maps/mock-maps-provider";

const maps = createMockMapsProvider();

describe("delivery eligibility", () => {
  it("allows in-zone Jackson Heights delivery", async () => {
    const result = await checkDeliveryEligibility({
      customerAddress: "37-12 82nd St, Jackson Heights, NY",
      merchantId: "merchant-junction-pizza",
      merchantAddress: "37-15 Junction Blvd",
      merchantOpen: true,
      merchantStoreOpen: true,
      zoneActive: true,
      maxWalkingRouteBlocks: 8,
      onlineCouriers: 2,
      nowIso: "2025-12-23T12:00:00Z",
      merchantHoursOpen: true,
      maps,
    });
    expect(result.eligible).toBe(true);
  });

  it("rejects when zone inactive", async () => {
    const result = await checkDeliveryEligibility({
      customerAddress: "37-12 82nd St, Jackson Heights, NY",
      merchantId: "m",
      merchantAddress: "37-15 Junction Blvd",
      merchantOpen: true,
      merchantStoreOpen: true,
      zoneActive: false,
      maxWalkingRouteBlocks: 8,
      onlineCouriers: 2,
      nowIso: "2025-12-23T12:00:00Z",
      merchantHoursOpen: true,
      maps,
    });
    expect(result.eligible).toBe(false);
    expect(result.failureCode).toBe("zone_inactive");
  });

  it("rejects when no couriers online", async () => {
    const result = await checkDeliveryEligibility({
      customerAddress: "37-12 82nd St, Jackson Heights, NY",
      merchantId: "m",
      merchantAddress: "37-15 Junction Blvd",
      merchantOpen: true,
      merchantStoreOpen: true,
      zoneActive: true,
      maxWalkingRouteBlocks: 8,
      onlineCouriers: 0,
      nowIso: "2025-12-23T12:00:00Z",
      merchantHoursOpen: true,
      maps,
    });
    expect(result.failureCode).toBe("no_couriers");
  });
});