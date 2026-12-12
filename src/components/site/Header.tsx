import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu as MenuIcon, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useBasket } from "@/lib/basket";
import { useSite } from "@/hooks/use-site";
import { cn } from "@/lib/utils";

export const NAV = [
  { hash: "top", label: "Home" },
  { hash: "about", label: "About" },
  { hash: "menu", label: "Menu" },
  { hash: "offers", label: "Offers" },
  { hash: "order", label: "Ordering" },
  { hash: "reservations", label: "Reservations" },
  { hash: "gallery", label: "Gallery" },
  { hash: "events", label: "Events" },
  { hash: "reviews", label: "Reviews" },
  { hash: "contact", label: "Contact" },
  { hash: "faq", label: "FAQ" },
  { hash: "policies", label: "Policies" },
] as const;

const PRIMARY = [
  "about",
  "menu",
  "offers",
  "reservations",
  "gallery",
  "contact",
];

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={cn("size-7", className)}
      aria-hidden="true"
    >
      <circle
        cx="16"
        cy="16"
        r="13"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle
        cx="16"
        cy="16"
        r="7.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        opacity="0.55"
      />
      <circle cx="16" cy="16" r="2.2" fill="currentColor" />
    </svg>
  );
}

export function Header() {
  const site = useSite();
  const { count, setOpen } = useBasket();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-6">
      <div
        className={cn(
          "mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-full border px-4 py-2 transition-all duration-500 lg:grid-cols-[auto_minmax(0,1fr)_auto]",
          scrolled
            ? "border-[#dedbd1]/80 bg-[#f7f6f0]/95 shadow-lg backdrop-blur-xl"
            : "border-white/20 bg-black/20 backdrop-blur-md",
        )}
      >
        <Link
          to="/"
          hash="top"
          className={cn(
            "flex min-w-0 items-center gap-2 transition-colors",
            scrolled ? "text-[#252b25]" : "text-white",
          )}
          aria-label={`${site.name} home`}
        >
          <BrandMark className="shrink-0" />
          <span className="truncate font-display text-lg tracking-[0.25em] sm:text-xl">
            {site.name}
          </span>
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden justify-center gap-1 lg:flex"
        >
          {NAV.filter((item) => PRIMARY.includes(item.hash)).map((item) => (
            <Link
              key={item.hash}
              to="/"
              hash={item.hash}
              className={cn(
                "rounded-full px-3 py-2 text-[11px] tracking-[0.14em] uppercase transition-colors",
                scrolled
                  ? "text-[#41483f] hover:bg-[#e9e7df] hover:text-[#202820]"
                  : "text-white/90 hover:bg-white/15 hover:text-white",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            className={cn(
              "relative rounded-full transition-colors",
              scrolled
                ? "border-[#c9c6bb] bg-white text-[#252b25] hover:bg-[#eeede7]"
                : "border-white/40 bg-white/10 text-white hover:bg-white/20 hover:text-white",
            )}
            onClick={() => setOpen(true)}
            aria-label={`Open basket, ${count} ${count === 1 ? "item" : "items"}`}
          >
            <ShoppingBag className="size-4" />
            <span className="hidden sm:inline">Basket</span>
            <span className="grid min-w-5 place-items-center rounded-full bg-primary px-1 text-xs text-primary-foreground tabular-nums">
              {count}
            </span>
          </Button>

          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className={cn(
                  "rounded-full transition-colors",
                  scrolled
                    ? "border-[#c9c6bb] bg-white text-[#252b25] hover:bg-[#eeede7]"
                    : "border-white/40 bg-white/10 text-white hover:bg-white/20 hover:text-white",
                )}
                aria-label="Open all sections"
              >
                <MenuIcon className="size-5" />
              </Button>
            </SheetTrigger>

            <SheetContent className="w-full overflow-y-auto bg-[#f7f6f0] text-[#252b25] sm:max-w-sm">
              <SheetHeader className="text-left">
                <SheetTitle className="font-display text-3xl font-normal tracking-[0.2em]">
                  {site.name}
                </SheetTitle>
                <SheetDescription>{site.tagline}</SheetDescription>
              </SheetHeader>

              <nav aria-label="All sections" className="mt-6 grid">
                {NAV.map((item, index) => (
                  <Link
                    key={item.hash}
                    to="/"
                    hash={item.hash}
                    onClick={() => setMenuOpen(false)}
                    className="grid grid-cols-[2.5rem_minmax(0,1fr)] items-baseline border-b border-[#dedbd1] py-3 font-display text-2xl transition-colors hover:text-primary"
                  >
                    <span className="font-sans text-xs text-muted-foreground tabular-nums">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {item.label}
                  </Link>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
