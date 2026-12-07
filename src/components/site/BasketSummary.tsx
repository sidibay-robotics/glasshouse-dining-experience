import { Minus, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBasket } from "@/lib/basket";
import { findItem } from "@/lib/menu";
import { describeSelections, lineTotal } from "@/lib/pricing";
import { formatPrice, site } from "@/lib/site";
import { cn } from "@/lib/utils";

export function BasketLines({ editable = true }: { editable?: boolean }) {
  const { lines, update, remove, customise } = useBasket();
  return (
    <ul className="divide-y">
      {lines.map((line) => {
        const item = findItem(line.itemId);
        if (!item) return null;
        const options = describeSelections(item, line.selections);
        return (
          <li key={line.lineId} className="py-4">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
              <div className="min-w-0">
                <p className="font-medium">
                  {!editable && <span className="text-muted-foreground">{line.quantity} × </span>}
                  {item.name}
                </p>
                {options.length > 0 && <p className="mt-0.5 text-sm text-muted-foreground">{options.join(", ")}</p>}
                {line.note && <p className="mt-0.5 text-sm text-muted-foreground italic">“{line.note}”</p>}
              </div>
              <p className="tabular-nums">{formatPrice(lineTotal(item, line))}</p>
            </div>
            {editable && (
              <div className="mt-3 flex items-center gap-2">
                <Button variant="outline" size="icon" className="size-8 rounded-full" aria-label={`Decrease ${item.name}`} onClick={() => update(line.lineId, { quantity: line.quantity - 1 })}>
                  <Minus />
                </Button>
                <span className="w-5 text-center text-sm tabular-nums">{line.quantity}</span>
                <Button variant="outline" size="icon" className="size-8 rounded-full" aria-label={`Increase ${item.name}`} onClick={() => update(line.lineId, { quantity: line.quantity + 1 })}>
                  <Plus />
                </Button>
                <Button variant="ghost" size="sm" className="ml-auto" onClick={() => customise(item, line)}>
                  <Pencil /> Edit
                </Button>
                <Button variant="ghost" size="sm" aria-label={`Remove ${item.name}`} onClick={() => remove(line.lineId)}>
                  <Trash2 /> Remove
                </Button>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function ModeToggle() {
  const { mode, setMode } = useBasket();
  return (
    <div role="radiogroup" aria-label="How would you like your order?" className="grid grid-cols-2 gap-1 rounded-full bg-muted p-1">
      {(["collection", "delivery"] as const).map((m) => (
        <button
          key={m}
          type="button"
          role="radio"
          aria-checked={mode === m}
          onClick={() => setMode(m)}
          className={cn(
            "cursor-pointer rounded-full px-4 py-2 text-sm capitalize transition-colors",
            mode === m ? "bg-card text-foreground shadow-soft" : "text-muted-foreground",
          )}
        >
          {m}
        </button>
      ))}
    </div>
  );
}

export function TotalsTable() {
  const { totals, mode } = useBasket();
  const rows: [string, number][] = [
    ["Subtotal", totals.subtotal],
    [mode === "delivery" ? "Delivery fee" : "Collection", totals.deliveryFee],
    [`Sales tax (${Math.round(site.taxRate * 100)}%)`, totals.tax],
  ];
  return (
    <dl className="space-y-1.5 text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="flex justify-between text-muted-foreground">
          <dt>{label}</dt>
          <dd className="tabular-nums">{label === "Collection" ? "Free" : formatPrice(value)}</dd>
        </div>
      ))}
      <div className="flex justify-between border-t pt-2 text-base font-medium">
        <dt>Total</dt>
        <dd className="tabular-nums">{formatPrice(totals.total)}</dd>
      </div>
      <p className="pt-1 text-xs text-muted-foreground">Fees and tax shown are demonstration values.</p>
    </dl>
  );
}
