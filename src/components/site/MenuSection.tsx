import { useState } from "react";
import { Plus, SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useBasket } from "@/lib/basket";
import { categories, menu, type CategoryId, type MenuItem } from "@/lib/menu";
import { dishImage } from "@/lib/menu-images";
import { formatPrice } from "@/lib/site";
import { cn } from "@/lib/utils";

export function DishCard({ item }: { item: MenuItem }) {
  const basket = useBasket();
  const image = dishImage(item.id);
  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-white/70 bg-card shadow-soft">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {image && (
          <img
            src={image}
            alt={item.name}
            width={960}
            height={720}
            loading="lazy"
            decoding="async"
            className={cn("size-full object-cover transition-transform duration-700 group-hover:scale-105", !item.available && "opacity-50 grayscale")}
          />
        )}
        {!item.available && (
          <span className="absolute top-3 left-3 rounded-full bg-card/90 px-3 py-1 text-xs tracking-widest uppercase">Unavailable today</span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3">
          <h3 className="text-2xl leading-tight">{item.name}</h3>
          <p className="text-lg text-primary tabular-nums">{formatPrice(item.price)}</p>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.description}</p>
        <p className="mt-3 text-xs text-muted-foreground">
          <span className="text-foreground">Ingredients:</span> {item.ingredients.join(", ")}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          <span className="text-foreground">Allergens:</span> {item.allergens.join(", ") || "None listed"}
        </p>
        {item.dietary.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {item.dietary.map((d) => (
              <li key={d} className="rounded-full bg-accent px-2.5 py-0.5 text-xs text-accent-foreground">
                {d}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-auto grid grid-cols-2 gap-2 pt-5">
          <Button
            className="rounded-full"
            disabled={!item.available}
            aria-label={`Add ${item.name} to basket`}
            onClick={() => {
              basket.add(item);
              toast.success(`${item.name} added to your basket`);
            }}
          >
            <Plus /> Add
          </Button>
          <Button variant="outline" className="rounded-full" disabled={!item.available} aria-label={`Customise ${item.name}`} onClick={() => basket.customise(item)}>
            <SlidersHorizontal /> Customise
          </Button>
        </div>
      </div>
    </article>
  );
}

export function MenuSection() {
  const [active, setActive] = useState<CategoryId | "all">("all");
  const shown = categories.filter((c) => active === "all" || c.id === active);
  return (
    <section id="menu" className="px-4 py-24 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <p className="eyebrow">Digital menu</p>
        <div className="mt-3 grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <h2 className="text-5xl sm:text-6xl">The menu</h2>
          <p className="max-w-md rounded-2xl border border-dashed border-primary/40 bg-accent/50 px-4 py-3 text-sm text-accent-foreground">
            Demonstration menu: dishes, prices and allergen details are sample content to be replaced with the restaurant's own.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5" role="group" aria-label="Food categories">
          <button
            type="button"
            aria-pressed={active === "all"}
            onClick={() => setActive("all")}
            className={cn(
              "cursor-pointer rounded-2xl border p-4 text-left transition-colors",
              active === "all" ? "border-primary bg-primary text-primary-foreground" : "border-white/70 bg-card hover:bg-accent",
            )}
          >
            <span className="font-display text-2xl">All dishes</span>
            <span className={cn("mt-1 block text-xs", active === "all" ? "text-primary-foreground/80" : "text-muted-foreground")}>{menu.length} plates</span>
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={active === c.id}
              onClick={() => setActive(c.id)}
              className={cn(
                "cursor-pointer rounded-2xl border p-4 text-left transition-colors",
                active === c.id ? "border-primary bg-primary text-primary-foreground" : "border-white/70 bg-card hover:bg-accent",
              )}
            >
              <span className="font-display text-2xl">{c.name}</span>
              <span className={cn("mt-1 block text-xs", active === c.id ? "text-primary-foreground/80" : "text-muted-foreground")}>{c.blurb}</span>
            </button>
          ))}
        </div>

        {shown.map((c) => (
          <div key={c.id} className="mt-14">
            <div className="flex items-center gap-4">
              <h3 className="text-3xl">{c.name}</h3>
              <div className="hairline flex-1" />
            </div>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {menu
                .filter((m) => m.category === c.id)
                .map((m) => (
                  <DishCard key={m.id} item={m} />
                ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
