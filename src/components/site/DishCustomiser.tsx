import { useEffect, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useBasket } from "@/lib/basket";
import { defaultSelections, unitPrice, type Selections } from "@/lib/pricing";
import { formatPrice } from "@/lib/site";
import { cn } from "@/lib/utils";

export function DishCustomiser() {
  const { customising, closeCustomise, add, update } = useBasket();
  const [selections, setSelections] = useState<Selections>({});
  const [note, setNote] = useState("");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!customising) return;
    setSelections(customising.line?.selections ?? defaultSelections(customising.item));
    setNote(customising.line?.note ?? "");
    setQuantity(customising.line?.quantity ?? 1);
  }, [customising]);

  const item = customising?.item;
  const editing = customising?.line;

  const toggle = (groupId: string, choiceId: string, single: boolean, required: boolean) => {
    setSelections((prev) => {
      const picked = prev[groupId] ?? [];
      const has = picked.includes(choiceId);
      let next: string[];
      if (single) next = has && !required ? [] : [choiceId];
      else next = has ? picked.filter((c) => c !== choiceId) : [...picked, choiceId];
      return { ...prev, [groupId]: next };
    });
  };

  const total = item ? unitPrice(item, selections) * quantity : 0;

  return (
    <Dialog open={Boolean(customising)} onOpenChange={(open) => !open && closeCustomise()}>
      <DialogContent className="max-h-[92svh] overflow-y-auto rounded-3xl sm:rounded-3xl">
        {item && (
          <>
            <DialogHeader>
              <DialogTitle className="font-display text-3xl font-normal">{item.name}</DialogTitle>
              <DialogDescription>{item.description}</DialogDescription>
            </DialogHeader>
            <div className="space-y-6">
              {item.optionGroups.map((group) => {
                const single = group.type === "single";
                return (
                  <fieldset key={group.id}>
                    <legend className="eyebrow mb-2">
                      {group.name}
                      <span className="ml-2 tracking-normal text-muted-foreground normal-case">
                        {group.required ? "Choose one" : single ? "Optional, choose one" : "Optional"}
                      </span>
                    </legend>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {group.choices.map((choice) => {
                        const checked = (selections[group.id] ?? []).includes(choice.id);
                        return (
                          <label
                            key={choice.id}
                            className={cn(
                              "grid cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl border px-3 py-2.5 text-sm transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring",
                              checked ? "border-primary bg-accent" : "hover:bg-muted",
                            )}
                          >
                            <input
                              type="checkbox"
                              className="sr-only"
                              checked={checked}
                              onChange={() => toggle(group.id, choice.id, single, Boolean(group.required))}
                            />
                            <span className="min-w-0">{choice.name}</span>
                            <span className="text-muted-foreground">{choice.price > 0 ? `+${formatPrice(choice.price)}` : "Included"}</span>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>
                );
              })}
              <div>
                <label htmlFor="dish-note" className="eyebrow mb-2 block">
                  Special instructions
                </label>
                <Textarea
                  id="dish-note"
                  value={note}
                  maxLength={300}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="For example: no onions, sauce on the side"
                />
              </div>
            </div>
            <div className="sticky -bottom-6 -mx-6 -mb-6 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 border-t bg-background px-6 py-4">
              <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" className="rounded-full" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity((q) => q - 1)}>
                  <Minus />
                </Button>
                <span className="w-6 text-center" aria-label="Quantity">
                  {quantity}
                </span>
                <Button variant="outline" size="icon" className="rounded-full" aria-label="Increase quantity" onClick={() => setQuantity((q) => q + 1)}>
                  <Plus />
                </Button>
              </div>
              <Button
                className="rounded-full"
                size="lg"
                onClick={() => {
                  if (editing) {
                    update(editing.lineId, { selections, note, quantity });
                    toast.success("Basket updated");
                  } else {
                    add(item, selections, note, quantity);
                    toast.success(`${item.name} added to your basket`);
                  }
                  closeCustomise();
                }}
              >
                {editing ? "Save changes" : "Add to basket"} · {formatPrice(total)}
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
