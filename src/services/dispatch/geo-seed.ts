import type { GeoPoint } from "@/types/maps-providers";

const JH_CENTER: GeoPoint = { lat: 40.7557, lng: -73.8831 };

const addressPoints: Record<string, GeoPoint> = {
  "37-12 82nd St, Jackson Heights, NY": { lat: 40.7548, lng: -73.8862 },
  "37-15 Junction Blvd": { lat: 40.7544, lng: -73.8855 },
  "78-02 Roosevelt Ave": { lat: 40.7565, lng: -73.8881 },
  "Roosevelt Ave & 80th St": { lat: 40.7551, lng: -73.8849 },
};

export function geoForAddress(address: string): GeoPoint {
  const hit = addressPoints[address];
  if (hit) return hit;
  const hash = [...address].reduce((s, c) => s + c.charCodeAt(0), 0);
  return {
    lat: JH_CENTER.lat + ((hash % 17) - 8) * 0.0004,
    lng: JH_CENTER.lng + ((hash % 23) - 11) * 0.00035,
  };
}

export function geoForMerchant(merchantId: string, address: string): GeoPoint {
  if (merchantId === "merchant-alma-taco-truck") {
    return addressPoints["Roosevelt Ave & 80th St"] ?? geoForAddress(address);
  }
  return geoForAddress(address);
}

export function geoForWorker(workerId: string): GeoPoint {
  const offsets: Record<string, GeoPoint> = {
    "user-courier-1": { lat: 40.7545, lng: -73.882 },
    "user-auditor-1": { lat: 40.756, lng: -73.885 },
  };
  return offsets[workerId] ?? {
    lat: JH_CENTER.lat + 0.001,
    lng: JH_CENTER.lng - 0.001,
  };
}