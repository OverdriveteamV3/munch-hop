const isBrowser = () => typeof window !== "undefined";

export function readJson<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJson<T>(key: string, value: T): void {
  if (!isBrowser()) return;
  localStorage.setItem(key, JSON.stringify(value));
}

export const storageKeys = {
  demoRole: "munch-hop:demo-role",
  demoUserId: "munch-hop:demo-user-id",
  cart: "munch-hop:cart",
  deliveryLocation: "munch-hop:delivery-location",
  navRailCollapsed: "munch-hop:nav-rail-collapsed",
  favorites: "munch-hop:favorites",
  recentSearches: "munch-hop:recent-searches",
  deliveryAddress: "munch-hop:delivery-address",
  customerOrders: "munch-hop:customer-orders",
  checkoutDraft: "munch-hop:checkout-draft",
  workforce: "munch-hop:workforce",
  inventory: "munch-hop:inventory",
  financial: "munch-hop:financial",
  merchant: "munch-hop:merchant",
  admin: "munch-hop:admin",
  dispatch: "munch-hop:dispatch",
} as const;