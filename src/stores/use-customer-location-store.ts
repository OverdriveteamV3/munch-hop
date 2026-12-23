"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { storageKeys } from "@/lib/storage";
import { defaultDeliveryAddress } from "@/services/demo/jackson-heights-catalog";

interface CustomerLocationState {
  deliveryAddress: string;
  zoneId: string;
  setDeliveryAddress: (address: string) => void;
  setZoneId: (zoneId: string) => void;
}

export const useCustomerLocationStore = create<CustomerLocationState>()(
  persist(
    (set) => ({
      deliveryAddress: defaultDeliveryAddress,
      zoneId: "zone-jackson-heights",
      setDeliveryAddress: (deliveryAddress) => set({ deliveryAddress }),
      setZoneId: (zoneId) => set({ zoneId }),
    }),
    { name: storageKeys.deliveryAddress },
  ),
);