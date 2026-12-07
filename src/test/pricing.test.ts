import { describe, expect, it } from "vitest";
import { findItem } from "@/lib/menu";
import { defaultSelections, orderTotals, unitPrice, type BasketLine } from "@/lib/pricing";

const config = { deliveryFeePence: 350, taxRate: 0.08 };

describe("pricing", () => {
  it("adds paid extras to the dish price", () => {
    const pizza = findItem("margherita")!;
    expect(unitPrice(pizza, defaultSelections(pizza))).toBe(1400);
    // 14 inch (+$6) with burrata (+$3.50) and olives (+$1.50)
    expect(unitPrice(pizza, { size: ["14"], toppings: ["burrata", "olives"] })).toBe(1400 + 600 + 350 + 150);
  });

  it("multiplies by quantity and charges the delivery fee only for delivery", () => {
    const burger = findItem("wagyu-burger")!;
    const lines: BasketLine[] = [
      { lineId: "a", itemId: burger.id, quantity: 2, selections: { extras: ["cheese"] }, note: "" },
    ];
    const collection = orderTotals(lines, findItem, "collection", config);
    expect(collection.subtotal).toBe((1800 + 150) * 2);
    expect(collection.deliveryFee).toBe(0);
    expect(collection.tax).toBe(312);
    expect(collection.total).toBe(3900 + 312);
    const delivery = orderTotals(lines, findItem, "delivery", config);
    expect(delivery.deliveryFee).toBe(350);
    expect(delivery.total).toBe(3900 + 350 + 312);
  });

  it("adds sales tax on the food subtotal", () => {
    const lines: BasketLine[] = [{ lineId: "a", itemId: "spritz", quantity: 3, selections: {}, note: "" }];
    const totals = orderTotals(lines, findItem, "collection", config);
    expect(totals.subtotal).toBe(2400);
    expect(totals.tax).toBe(192);
    expect(totals.total).toBe(2592);
  });

  it("charges no delivery fee on an empty basket", () => {
    expect(orderTotals([], findItem, "delivery", config).total).toBe(0);
  });
});
