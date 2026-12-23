import { createMockBackendServices } from "@/server/services/mock-services";
import type { BackendServices } from "@/server/services/interfaces";

let services: BackendServices | null = null;

/**
 * Server-only service registry. Next.js route handlers and workers resolve dependencies here.
 * UI layers keep existing Zustand/demo data until explicitly wired behind feature flags.
 */
export function getBackendServices(): BackendServices {
  if (!services) {
    services = createMockBackendServices();
  }
  return services;
}