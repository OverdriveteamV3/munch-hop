import { describe, expect, it } from "vitest";
import {
  canTransitionAssignment,
  isOfferExpired,
  nextAssignmentState,
} from "@/lib/dispatch/assignment-fsm";

describe("delivery assignment state machine", () => {
  it("offers from available", () => {
    expect(
      nextAssignmentState("available", {
        type: "offer",
        offeredWorkerIds: ["w1"],
        expiresAt: "2099-01-01T00:00:00Z",
      }),
    ).toBe("offered");
  });

  it("locks and accepts", () => {
    expect(nextAssignmentState("offered", { type: "lock", workerId: "w1" })).toBe(
      "locked",
    );
    expect(
      nextAssignmentState("locked", { type: "confirm_accept", workerId: "w1" }),
    ).toBe("accepted");
  });

  it("rejects invalid transition confirm from offered", () => {
    expect(
      canTransitionAssignment("offered", { type: "confirm_accept", workerId: "w1" }),
    ).toBe(false);
  });

  it("expires stale offers", () => {
    expect(isOfferExpired({ expiresAt: "2020-01-01T00:00:00Z" }, "2025-01-01T00:00:00Z")).toBe(
      true,
    );
    expect(nextAssignmentState("offered", { type: "expire" })).toBe("expired");
  });

  it("detects assignment conflict after accept", () => {
    expect(canTransitionAssignment("accepted", { type: "lock", workerId: "w2" })).toBe(
      false,
    );
  });
});