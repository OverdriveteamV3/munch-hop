import { describe, expect, it } from "vitest";
import { canTransition } from "@/lib/orders/transitions";

describe("order lifecycle transitions", () => {
  it("allows valid forward transitions", () => {
    expect(canTransition("payment_authorized", "confirmed")).toBe(true);
    expect(canTransition("out_for_delivery", "delivered")).toBe(true);
  });

  it("blocks invalid skips", () => {
    expect(canTransition("payment_authorized", "delivered")).toBe(false);
    expect(canTransition("delivered", "confirmed")).toBe(false);
  });

  it("allows cancel from active states", () => {
    expect(canTransition("shopping_or_preparing", "cancelled")).toBe(true);
  });
});