import { describe, expect, it } from "vitest";
import { streetBlocksBetween, walkingRouteBlocks } from "@/lib/dispatch/blocks";

describe("street blocks", () => {
  it("does not treat eight blocks as uniform distance", () => {
    const northSouth = streetBlocksBetween(
      { lat: 40.7557, lng: -73.8831 },
      { lat: 40.7649, lng: -73.8831 },
    );
    const eastWest = streetBlocksBetween(
      { lat: 40.7557, lng: -73.8831 },
      { lat: 40.7557, lng: -73.8701 },
    );
    expect(northSouth).not.toEqual(eastWest);
    expect(walkingRouteBlocks(northSouth)).toBeGreaterThan(northSouth);
  });
});