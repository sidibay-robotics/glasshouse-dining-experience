import { lazy, Suspense, useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, Hand, Plus, SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useBasket } from "@/lib/basket";
import { STAGES, STOPS, TABLE_FROM, stageFor } from "@/lib/journey";
import { categoryName, tableDishes, type MenuItem } from "@/lib/menu";
import { dishImage } from "@/lib/menu-images";
import { formatPrice, site } from "@/lib/site";
import { cn } from "@/lib/utils";
import exterior from "@/assets/menu/gallery-exterior.webp";
import dining from "@/assets/menu/gallery-dining.webp";
import type { TableControl } from "@/components/three/DiningTable";
import type { Tier } from "@/components/three/Experience";

const Experience = lazy(() => import("@/components/three/Experience"));

type View = "pending" | "3d" | "photos";
const TABLE_ANCHOR = 0.9;

function DishPanel({ dish, onPrev, onNext }: { dish: MenuItem; onPrev: () => void; onNext: () => void }) {
  const basket = useBasket();
  const [expanded, setExpanded] = useState(false);
  const image = dishImage(dish.id);
  return (
    <aside
      aria-label="Selected dish"
      aria-live="polite"
      className="glass pointer-events-auto absolute inset-x-3 bottom-3 max-h-[47svh] overflow-y-auto rounded-3xl p-4 lg:inset-x-auto lg:top-24 lg:right-6 lg:bottom-6 lg:max-h-none lg:w-[380px] lg:p-6"
    >
      <div key={dish.id} className="animate-in fade-in slide-in-from-bottom-2 duration-500">
        <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-4 lg:block">
          {image && (
            <img
              src={image}
              alt={dish.name}
              width={960}
              height={720}
              className="size-20 rounded-2xl object-cover shadow-soft lg:mb-5 lg:aspect-[4/3] lg:h-auto lg:w-full"
            />
          )}
          <div className="min-w-0">
            <p className="eyebrow">{categoryName(dish.category)}</p>
            <h3 className="mt-1 text-2xl leading-tight lg:text-3xl">{dish.name}</h3>
            <p className="mt-1 text-lg text-primary">{formatPrice(dish.price)}</p>
          </div>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{dish.description}</p>

        <div className="mt-4 grid grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)_auto] items-center gap-2">
          <Button variant="outline" size="icon" className="rounded-full" onClick={onPrev} aria-label="Previous dish">
            <ChevronLeft />
          </Button>
          <Button
            className="rounded-full"
            disabled={!dish.available}
            onClick={() => {
              basket.add(dish);
              toast.success(`${dish.name} added to your basket`);
            }}
          >
            <Plus /> Add to basket
          </Button>
          <Button variant="outline" className="rounded-full" disabled={!dish.available} onClick={() => basket.customise(dish)}>
            <SlidersHorizontal /> Customise
          </Button>
          <Button variant="outline" size="icon" className="rounded-full" onClick={onNext} aria-label="Next dish">
            <ChevronRight />
          </Button>
        </div>

        <button
          type="button"
          className="mt-3 flex w-full cursor-pointer items-center justify-center gap-1 text-xs tracking-widest text-muted-foreground uppercase lg:hidden"
          aria-expanded={expanded}
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? "Hide details" : "Ingredients & allergens"}
          <ChevronDown className={cn("size-4 transition-transform", expanded && "rotate-180")} />
        </button>

        <dl className={cn("mt-4 space-y-4 text-sm lg:block", expanded ? "block" : "hidden")}>
          <div>
            <dt className="eyebrow">Ingredients</dt>
            <dd className="mt-1 text-muted-foreground">{dish.ingredients.join(" · ")}</dd>
          </div>
          <div>
            <dt className="eyebrow">Options</dt>
            <dd className="mt-1 text-muted-foreground">{dish.optionGroups.map((g) => g.name).join(" · ") || "None"}</dd>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <dt className="eyebrow">Dietary</dt>
              <dd className="mt-1 text-muted-foreground">{dish.dietary.join(", ") || "No labels"}</dd>
            </div>
            <div>
              <dt className="eyebrow">Allergens</dt>
              <dd className="mt-1 text-muted-foreground">{dish.allergens.join(", ") || "None listed"}</dd>
            </div>
          </div>
        </dl>
      </div>
    </aside>
  );
}

export function Journey() {
  const container = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const control = useRef<TableControl>({ target: 0, dragging: false });
  const pointer = useRef<{ x: number; y: number; last: number; moved: boolean } | null>(null);
  const [view, setView] = useState<View>("pending");
  const [tier, setTier] = useState<Tier>("high");
  const [reducedMotion, setReducedMotion] = useState(false);
  const [ready, setReady] = useState(false);
  const [stage, setStage] = useState(0);
  const [tableActive, setTableActive] = useState(false);
  const [selectedId, setSelectedId] = useState<string>(tableDishes[0]?.id ?? "");

  // Decide between the 3D scene and the photo fallback once we know what the device can do.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    let webgl = false;
    try {
      const probe = document.createElement("canvas");
      webgl = Boolean(probe.getContext("webgl2") ?? probe.getContext("webgl"));
    } catch {
      webgl = false;
    }
    const nav = navigator as Navigator & { deviceMemory?: number };
    const modest =
      (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4 || window.matchMedia("(pointer: coarse)").matches;
    setTier(params.get("quality") === "low" || modest ? "low" : "high");
    setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setView(!webgl || params.get("view") === "photos" ? "photos" : "3d");
  }, []);

  const photos = view === "photos";
  const heightVh = photos ? 200 : 700;

  useEffect(() => {
    const update = () => {
      const el = container.current;
      if (!el) return;
      const scrollable = el.offsetHeight - window.innerHeight;
      const raw = Math.min(1, Math.max(0, (window.scrollY - el.offsetTop) / Math.max(1, scrollable)));
      const p = photos ? (raw < 0.5 ? 0 : TABLE_ANCHOR) : raw;
      progress.current = p;
      setStage(stageFor(p));
      setTableActive(p >= TABLE_FROM);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [photos]);

  const goTo = useCallback((p: number) => {
    const el = container.current;
    if (!el) return;
    window.scrollTo({ top: el.offsetTop + p * (el.offsetHeight - window.innerHeight) });
  }, []);

  const step = (dir: number) => {
    const i = tableDishes.findIndex((d) => d.id === selectedId);
    const next = tableDishes[(i + dir + tableDishes.length) % tableDishes.length];
    if (next) setSelectedId(next.id);
  };

  const onPointerDown = (e: ReactPointerEvent) => {
    pointer.current = { x: e.clientX, y: e.clientY, last: e.clientX, moved: false };
  };
  const onPointerMove = (e: ReactPointerEvent) => {
    const p = pointer.current;
    if (!p || !tableActive) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    if (!p.moved && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) p.moved = true;
    if (p.moved) {
      control.current.dragging = true;
      control.current.target += (e.clientX - p.last) * 0.009;
    }
    p.last = e.clientX;
  };
  const onPointerEnd = () => {
    pointer.current = null;
    control.current.dragging = false;
  };

  const selected = tableDishes.find((d) => d.id === selectedId) ?? tableDishes[0];
  const current = STAGES[stage];
  const selectedImage = selected ? dishImage(selected.id) : undefined;

  return (
    <div ref={container} className="relative" style={{ height: `${heightVh}vh` }}>
      <div id="top" className="absolute top-0" />
      <div id="table" className="absolute" style={{ top: `${(photos ? 0.5 : TABLE_ANCHOR) * (heightVh - 100)}vh` }} />

      <div className="surface-pearl sticky top-0 h-svh overflow-hidden">
        {/* the scene */}
        {view === "3d" && (
          <div
            data-scene-ready={ready ? "true" : undefined}
            className={cn(
              "absolute inset-0 touch-pan-y transition-opacity duration-1000 [&_canvas]:!touch-pan-y",
              ready ? "opacity-100" : "opacity-0",
              tableActive ? "cursor-grab active:cursor-grabbing" : "pointer-events-none",
            )}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerEnd}
            onPointerLeave={onPointerEnd}
            onPointerCancel={onPointerEnd}
          >
            <Suspense fallback={null}>
              <Experience
                progress={progress}
                control={control}
                selectedId={selectedId}
                tableActive={tableActive}
                onSelect={setSelectedId}
                onReady={() => setReady(true)}
                tier={tier}
                reducedMotion={reducedMotion}
              />
            </Suspense>
          </div>
        )}
        {photos && (
          <div className="absolute inset-0">
            <img
              src={tableActive ? dining : exterior}
              alt=""
              className={cn("size-full object-cover transition-all duration-700", tableActive && "scale-105 opacity-40 blur-sm")}
              fetchPriority="high"
            />
            {tableActive && selectedImage && selected && (
              <div className="absolute inset-x-0 top-36 flex justify-center lg:top-1/2 lg:right-[420px] lg:-translate-y-1/2">
                <img
                  key={selected.id}
                  src={selectedImage}
                  alt={selected.name}
                  className="size-56 animate-in rounded-full object-cover shadow-glass duration-500 zoom-in-90 fade-in sm:size-72 lg:size-[26rem]"
                />
              </div>
            )}
          </div>
        )}
        {view === "3d" && !ready && (
          <p className="absolute inset-x-0 bottom-8 animate-pulse text-center text-xs tracking-[0.3em] text-muted-foreground uppercase">
            Preparing the 3D restaurant
          </p>
        )}

        {/* soft veil so the opening words stay readable */}
        <div
          className={cn(
            "pointer-events-none absolute inset-0 bg-linear-to-b from-background/70 via-background/10 to-transparent transition-opacity duration-700 lg:bg-linear-to-r lg:from-background/80 lg:via-background/20",
            stage === 0 ? "opacity-100" : "opacity-0",
          )}
        />

        <div className="pointer-events-none absolute inset-0">
          {/* opening */}
          <div
            className={cn(
              "absolute inset-x-0 top-0 flex h-full flex-col justify-start px-6 pt-28 transition-all duration-700 sm:px-10 lg:justify-center lg:px-20 lg:pt-0",
              stage === 0 ? "opacity-100" : "pointer-events-none -translate-y-6 opacity-0",
            )}
          >
            <p className="eyebrow">Futuristic glasshouse dining</p>
            <h1 className="mt-4 max-w-3xl text-6xl leading-[0.95] tracking-[0.08em] sm:text-7xl lg:text-8xl">{site.name}</h1>
            <p className="mt-3 font-display text-2xl tracking-[0.2em] text-primary uppercase sm:text-3xl">{site.tagline}</p>
            <p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground">
              Walk through the pavilion, take a seat at the central table and choose your dishes in 3D.
            </p>
            <div className={cn("mt-7 flex flex-wrap gap-3", stage === 0 && "pointer-events-auto")}>
              <Button size="lg" className="rounded-full" onClick={() => goTo(photos ? 0.5 : TABLE_ANCHOR)}>
                Go to the 3D table
              </Button>
              <Button size="lg" variant="outline" className="rounded-full bg-card/60 backdrop-blur" asChild>
                <a href="#menu">View the menu</a>
              </Button>
            </div>
          </div>
          <div
            className={cn(
              "absolute inset-x-0 bottom-6 flex flex-col items-center gap-1 text-xs tracking-[0.3em] text-muted-foreground uppercase transition-opacity duration-500",
              stage === 0 && (ready || photos) ? "opacity-100" : "opacity-0",
            )}
          >
            Scroll to enter
            <ChevronDown className="size-4 animate-bounce" />
          </div>

          {/* walkthrough captions */}
          {!photos &&
            STAGES.map((s, i) =>
              i === 0 || i === STAGES.length - 1 ? null : (
                <div
                  key={s.label}
                  className={cn(
                    "glass absolute bottom-8 left-4 max-w-xs rounded-2xl p-5 transition-all duration-700 sm:left-10 lg:left-20",
                    stage === i ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0",
                  )}
                >
                  <p className="eyebrow">
                    0{i} — {s.label}
                  </p>
                  <p className="mt-2 font-display text-3xl">{s.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
                </div>
              ),
            )}

          {/* stage rail */}
          {!photos && (
            <nav
              aria-label="Walkthrough stages"
              className={cn(
                "pointer-events-auto absolute top-1/2 right-3 hidden -translate-y-1/2 flex-col gap-3 transition-opacity sm:flex",
                tableActive && "lg:opacity-0 lg:pointer-events-none",
              )}
            >
              {STAGES.map((s, i) => (
                <button
                  key={s.label}
                  type="button"
                  aria-label={`Go to ${s.label}`}
                  aria-current={stage === i ? "step" : undefined}
                  onClick={() => goTo(i === STAGES.length - 1 ? TABLE_ANCHOR : (STOPS[i] ?? 0))}
                  className={cn(
                    "size-2.5 cursor-pointer rounded-full border border-primary/60 transition-all",
                    stage === i ? "scale-125 bg-primary" : "bg-card/70 hover:bg-primary/40",
                  )}
                />
              ))}
            </nav>
          )}

          {/* table stage */}
          <div className={cn("absolute inset-0 transition-opacity duration-700", tableActive ? "opacity-100" : "opacity-0")} inert={!tableActive}>
            <div className="absolute inset-x-0 top-[4.75rem] lg:top-24 lg:right-[420px]">
              <div className="pointer-events-auto flex gap-2 overflow-x-auto px-3 pb-2 [scrollbar-width:none] sm:px-6 lg:flex-wrap lg:justify-center">
                {tableDishes.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    aria-pressed={d.id === selectedId}
                    aria-label={`${categoryName(d.category)}: ${d.name}`}
                    onClick={() => setSelectedId(d.id)}
                    className={cn(
                      "shrink-0 cursor-pointer rounded-full border px-4 py-2 text-xs tracking-[0.18em] uppercase backdrop-blur transition-colors",
                      d.id === selectedId
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-white/70 bg-card/70 text-foreground hover:bg-accent",
                    )}
                  >
                    {categoryName(d.category)}
                  </button>
                ))}
              </div>
              <p className="mt-1 flex items-center justify-center gap-2 text-[0.7rem] tracking-[0.2em] text-muted-foreground uppercase">
                {photos ? (
                  "3D isn't available on this device — showing photographs"
                ) : (
                  <>
                    <Hand className="size-3.5" /> Drag to turn the table · tap a dish
                  </>
                )}
              </p>
            </div>
            {selected && <DishPanel dish={selected} onPrev={() => step(-1)} onNext={() => step(1)} />}
          </div>
        </div>
        <span className="sr-only">{current ? `${current.label}: ${current.text}` : ""}</span>
      </div>
    </div>
  );
}
