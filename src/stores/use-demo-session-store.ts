"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Role, User } from "@/types/domain";
import { getUserById, getUserByRole } from "@/services/demo";
import { storageKeys } from "@/lib/storage";

export type DemoRole = Role;

interface DemoSessionState {
  demoRole: DemoRole;
  demoUserId: string;
  setDemoRole: (role: DemoRole) => void;
  currentUser: () => User;
}

function userIdForRole(role: DemoRole): string {
  return getUserByRole(role).id;
}

export const useDemoSessionStore = create<DemoSessionState>()(
  persist(
    (set, get) => ({
      demoRole: "customer",
      demoUserId: userIdForRole("customer"),
      setDemoRole: (role) => {
        const user = getUserByRole(role);
        set({ demoRole: role, demoUserId: user.id });
      },
      currentUser: () => {
        const id = get().demoUserId;
        return getUserById(id) ?? getUserByRole(get().demoRole);
      },
    }),
    {
      name: storageKeys.demoRole,
      partialize: (s) => ({
        demoRole: s.demoRole,
        demoUserId: s.demoUserId,
      }),
    },
  ),
);