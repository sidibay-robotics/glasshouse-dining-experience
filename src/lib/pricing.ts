import type { MenuItem } from "./menu";

export type Selections = Record<string, string[]>;

export type BasketLine = {
  lineId: string;
  itemId: string;
  quantity: number;
  selections: Selections;
  note: string;
};

export type OrderMode = "delivery" | "collection";

/** Options picked by default: the first choice of every required single-choice group. */
export function defaultSelections(item: MenuItem): Selections {
  const out: Selections = {};
  for (const group of item.optionGroups) {
    const first = group.choices[0];
    if (group.type === "single" && group.required && first) out[group.id] = [first.id];
  }
  return out;
}

/** Price of one portion: base price plus every selected paid extra. */
export function unitPrice(item: MenuItem, selections: Selections): number {
  let total = item.price;
  for (const group of item.optionGroups) {
    const picked = selections[group.id] ?? [];
    for (const choice of group.choices) {
      if (picked.includes(choice.id)) total += choice.price;
    }
  }
  return total;
}

export function lineTotal(item: MenuItem, line: BasketLine): number {
  return unitPrice(item, line.selections) * line.quantity;
}

export type Totals = {
  subtotal: number;
  deliveryFee: number;
  /** Sales tax on the food subtotal, added on top. */
  tax: number;
  total: number;
};

export function orderTotals(
  lines: BasketLine[],
  findItem: (id: string) => MenuItem | undefined,
  mode: OrderMode,
  config: { deliveryFeePence: number; taxRate: number },
): Totals {
  let subtotal = 0;
  for (const line of lines) {
    const item = findItem(line.itemId);
    if (item) subtotal += lineTotal(item, line);
  }
  const deliveryFee = mode === "delivery" && subtotal > 0 ? config.deliveryFeePence : 0;
  const tax = Math.round(subtotal * config.taxRate);
  const total = subtotal + deliveryFee + tax;
  return { subtotal, deliveryFee, tax, total };
}

export function describeSelections(item: MenuItem, selections: Selections): string[] {
  const out: string[] = [];
  for (const group of item.optionGroups) {
    const picked = selections[group.id] ?? [];
    for (const choice of group.choices) {
      if (picked.includes(choice.id)) out.push(choice.name);
    }
  }
  return out;
}
