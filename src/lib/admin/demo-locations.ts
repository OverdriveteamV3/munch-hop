import type { DispatchMapMarker } from "@/types/admin-platform";

export const JACKSON_HEIGHTS_ZONE_BOUNDS = {
  x: 18,
  y: 22,
  width: 64,
  height: 56,
};

export function buildDemoDispatchMarkers(): DispatchMapMarker[] {
  return [
    {
      id: "dm-courier-1",
      kind: "courier",
      label: "Jordan L.",
      entityId: "user-courier-1",
      x: 42,
      y: 58,
    },
    {
      id: "dm-courier-2",
      kind: "courier",
      label: "Demo courier",
      entityId: "user-courier-2",
      x: 55,
      y: 44,
    },
    {
      id: "dm-auditor-1",
      kind: "auditor",
      label: "Sam P.",
      entityId: "user-auditor-1",
      x: 30,
      y: 38,
    },
    {
      id: "dm-merchant-pizza",
      kind: "merchant",
      label: "Junction Pizza",
      entityId: "merchant-junction-pizza",
      x: 48,
      y: 52,
    },
    {
      id: "dm-merchant-bodega",
      kind: "merchant",
      label: "Roosevelt Bodega",
      entityId: "merchant-roosevelt-bodega",
      x: 36,
      y: 62,
    },
    {
      id: "dm-merchant-grocery",
      kind: "merchant",
      label: "La Canasta",
      entityId: "merchant-la-canasta-grocery",
      x: 62,
      y: 48,
    },
  ];
}