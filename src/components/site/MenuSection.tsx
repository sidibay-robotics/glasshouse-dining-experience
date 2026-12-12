import { useState } from "react";
import { Plus, SlidersHorizontal, UtensilsCrossed } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useBasket } from "@/lib/basket";
import { categories, menu, type CategoryId, type MenuItem } from "@/lib/menu";
import { dishImage } from "@/lib/menu-images";
import { formatPrice } from "@/lib/site";
import { useSite } from "@/hooks/use-site";
import { cn } from "@/lib/utils";

export function DishCard({ item }: { item: MenuItem }) {
  const site = useSite();
  const basket = useBasket();
  const image = dishImage(item.id);

  return (
    <article className="group flex flex-col overflow-hidden rounded-[1.5rem] border border-[#dcd9cf] bg-[#faf9f5] text-[#252b25] shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative aspect-[5/4] overflow-hidden bg-[#e8e6dd]">
        {image ? (
          <img
            src={image}
            alt={item.name}
            width={960}
            height={768}
            loading="lazy"
            decoding="async"
            className={cn(
              "size-full object-cover transition-transform duration-700 group-hover:scale-110",
              !item.available && "opacity-50 grayscale",
            )}
          />
        ) : (
          <div className="flex size-full items-center justify-center">
            <UtensilsCrossed className="size-10 text-[#a7a69b]" />
          </div>
        )}

        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/60 to-transparent p-5">
          <span className="text-xs tracking-[0.2em] text-white/85 uppercase">
            {site.name} selection
          </span>
          {!item.available && (
            <span className="rounded-full bg-white/90 px-3 py-1 text-xs text-black">
              Unavailable today
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-2xl leading-tight sm:text-3xl">
            {item.name}
          </h3>
          <p className="shrink-0 pt-1 text-lg text-primary tabular-nums">
            {formatPrice(item.price)}
          </p>
        </div>

        <p className="mt-3 text-sm leading-7 text-[#74786f]">
          {item.description}
        </p>

        {item.dietary.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2">
            {item.dietary.map((d) => (
              <li
                key={d}
                className="rounded-full border border-[#d5d1c5] px-3 py-1 text-[10px] tracking-wider text-[#656b61] uppercase"
              >
                {d}
              </li>
            ))}
          </ul>
        )}

        <details className="mt-5 border-t border-[#e4e1d8] pt-4">
          <summary className="cursor-pointer text-xs tracking-[0.15em] text-primary uppercase">
            Ingredients & allergen information
          </summary>
          <div className="mt-3 space-y-2 text-xs leading-6 text-[#74786f]">
            <p>
              <strong className="text-[#30382f]">Ingredients:</strong>{" "}
              {item.ingredients.join(", ")}
            </p>
            <p>
              <strong className="text-[#30382f]">Allergens:</strong>{" "}
              {item.allergens.join(", ") || "None listed"}
            </p>
          </div>
        </details>

        <div className="mt-auto grid grid-cols-2 gap-2 pt-6">
          <Button
            className="rounded-full"
            disabled={!item.available}
            aria-label={`Add ${item.name} to basket`}
            onClick={() => {
              basket.add(item);
              toast.success(`${item.name} added to your basket`);
            }}
          >
            <Plus className="size-4" />
            Add
          </Button>

          <Button
            variant="outline"
            className="rounded-full border-[#c9c5b8] text-[#30382f] hover:bg-[#eae8df]"
            disabled={!item.available}
            aria-label={`Customise ${item.name}`}
            onClick={() => basket.customise(item)}
          >
            <SlidersHorizontal className="size-4" />
            Customise
          </Button>
        </div>
      </div>
    </article>
  );
}

export function MenuSection() {
  const site = useSite();
  const [active, setActive] = useState<CategoryId | "all">("all");

  const shown = categories.filter(
    (category) => active === "all" || category.id === active,
  );

  return (
    <section
      id="menu"
      className="bg-[#f2f0e9] px-5 py-28 text-[#252b25] sm:px-10 lg:py-36"
    >
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="text-xs tracking-[0.35em] text-primary uppercase">
              A taste of {site.name}
            </p>
            <h2 className="mt-4 font-display text-6xl leading-none sm:text-8xl">
              The menu.
            </h2>
            <p className="mt-6 max-w-xl text-base leading-8 text-[#73796f]">
              Thoughtfully selected dishes, beautifully presented.
              Explore the collection and discover something worth sharing.
            </p>
          </div>

          <div className="max-w-sm border-l-2 border-primary/50 pl-5 text-sm leading-7 text-[#73796f]">
            Our digital menu is a demonstration. Confirm actual dishes,
            prices and allergen information with the restaurant before launch.
          </div>
        </div>

        <div
          className="mt-14 flex gap-3 overflow-x-auto pb-4"
          role="group"
          aria-label="Food categories"
        >
          <button
            type="button"
            aria-pressed={active === "all"}
            onClick={() => setActive("all")}
            className={cn(
              "shrink-0 rounded-full border px-6 py-3 text-sm transition-all",
              active === "all"
                ? "border-[#252b25] bg-[#252b25] text-white"
                : "border-[#d1cec2] text-[#62685e] hover:border-primary",
            )}
          >
            All dishes · {menu.length}
          </button>

          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              aria-pressed={active === category.id}
              onClick={() => setActive(category.id)}
              className={cn(
                "shrink-0 rounded-full border px-6 py-3 text-sm transition-all",
                active === category.id
                  ? "border-[#252b25] bg-[#252b25] text-white"
                  : "border-[#d1cec2] text-[#62685e] hover:border-primary",
              )}
            >
              {category.name}
            </button>
          ))}
        </div>

        {shown.map((category) => {
          const dishes = menu.filter(
            (item) => item.category === category.id,
          );

          return (
            <div key={category.id} className="mt-16">
              <div className="mb-8 flex items-end justify-between gap-4 border-b border-[#d8d5ca] pb-5">
                <div>
                  <p className="text-[10px] tracking-[0.3em] text-primary uppercase">
                    Explore the collection
                  </p>
                  <h3 className="mt-2 font-display text-4xl sm:text-5xl">
                    {category.name}
                  </h3>
                </div>
                <span className="text-xs text-[#888a80]">
                  {dishes.length} selections
                </span>
              </div>

              <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                {dishes.map((item) => (
                  <DishCard key={item.id} item={item} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
