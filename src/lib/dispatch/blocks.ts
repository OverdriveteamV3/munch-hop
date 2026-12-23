import type { GeoPoint } from "@/types/maps-providers";

/**
 * Street blocks are a neighborhood-relative unit in this demo.
 * Eight blocks uptown is not the same distance as eight blocks crosstown.
 */
export function streetBlocksBetween(a: GeoPoint, b: GeoPoint): number {
  const dLat = Math.abs(a.lat - b.lat);
  const dLng = Math.abs(a.lng - b.lng);
  const nsBlocks = dLat / 0.00115;
  const ewBlocks = dLng / 0.00072;
  const crosstownPenalty = dLng > dLat ? 1.12 : 1.0;
  return (nsBlocks + ewBlocks) * crosstownPenalty;
}

export function walkingRouteBlocks(straightLineBlocks: number): number {
  return straightLineBlocks * (1.18 + (straightLineBlocks % 3) * 0.04);
}