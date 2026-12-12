import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSite } from "@/hooks/use-site";

import exterior from "@/assets/menu/gallery-exterior.webp";
import dining from "@/assets/menu/gallery-dining.webp";

export function Journey() {
  const site = useSite();
  // A long word in the restaurant's name gets smaller lettering so it never runs off a phone screen.
  const longestWord = Math.max(...site.name.split(/\s+/).map((w) => w.length));
  const nameSize =
    longestWord > 7 ? "text-5xl sm:text-7xl lg:text-8xl xl:text-9xl" : "text-7xl sm:text-8xl lg:text-[10rem]";
  return (
    <section
      id="top"
      className="relative isolate min-h-[100svh] overflow-hidden bg-[#111714] text-white"
    >
      {/* Full-screen architectural photograph */}
      <img
        src={exterior}
        alt={`${site.name} glasshouse restaurant exterior`}
        fetchPriority="high"
        className="absolute inset-0 size-full object-cover object-center"
      />

      {/* Cinematic overlays */}
      <div className="absolute inset-0 bg-black/25" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/25" />

      {/* Main hero content */}
      <div className="relative mx-auto flex min-h-[100svh] max-w-[1600px] flex-col justify-center px-6 pb-28 pt-32 sm:px-10 lg:px-20">
        <div className="max-w-4xl">
          <div className="mb-7 flex items-center gap-4">
            <span className="h-px w-12 bg-white/80" />
            <p className="text-[10px] font-medium tracking-[0.38em] text-white/85 uppercase sm:text-xs">
              A new perspective on dining
            </p>
          </div>

          <h1 className={`font-display leading-[0.88] font-normal tracking-[0.02em] break-words ${nameSize}`}>
            {site.name}
          </h1>

          <p className="mt-7 font-display text-lg tracking-[0.3em] text-white/90 uppercase sm:text-2xl">
            {site.tagline}
          </p>

          <p className="mt-7 max-w-lg text-sm leading-7 text-white/80 sm:text-base sm:leading-8">
            Discover a dining experience shaped by architecture, atmosphere
            and thoughtful modern cooking. Every detail invites you to slow
            down and enjoy the moment.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Button
              size="lg"
              className="h-13 rounded-full bg-white px-7 text-sm text-black hover:bg-white/85"
              asChild
            >
              <a href="#menu">
                Explore the menu
                <ArrowUpRight className="ml-2 size-4" />
              </a>
            </Button>

            <Button
              size="lg"
              variant="outline"
              className="h-13 rounded-full border-white/60 bg-white/10 px-7 text-sm text-white backdrop-blur-md hover:bg-white/20 hover:text-white"
              asChild
            >
              <a href="#reservations">
                Reserve a table
                <ArrowRight className="ml-2 size-4" />
              </a>
            </Button>
          </div>
        </div>

        {/* Small editorial image panel */}
        <div className="absolute right-6 bottom-24 hidden w-64 overflow-hidden rounded-2xl border border-white/25 bg-white/10 p-2 shadow-2xl backdrop-blur-md sm:block lg:right-16 lg:bottom-20 lg:w-80">
          <img
            src={dining}
            alt={`${site.name} dining room`}
            loading="lazy"
            className="aspect-[16/10] w-full rounded-xl object-cover"
          />
          <div className="flex items-center justify-between px-2 pt-3 pb-1">
            <div>
              <p className="text-[9px] tracking-[0.25em] text-white/60 uppercase">
                Inside {site.name}
              </p>
              <p className="mt-1 font-display text-lg">The dining room</p>
            </div>
            <ArrowUpRight className="size-5 text-white/75" />
          </div>
        </div>

        {/* Scroll indicator */}
        <a
          href="#about"
          className="absolute bottom-8 left-6 flex items-center gap-3 text-[10px] tracking-[0.3em] text-white/75 uppercase transition-colors hover:text-white sm:left-10 lg:left-20"
        >
          <span className="flex size-9 items-center justify-center rounded-full border border-white/40">
            <ArrowDown className="size-4" />
          </span>
          Discover {site.name}
        </a>

        <div className="absolute right-6 bottom-9 hidden text-right text-[9px] tracking-[0.25em] text-white/60 uppercase sm:block lg:right-20">
          Dining · Architecture · Experience
        </div>
      </div>
    </section>
  );
}
