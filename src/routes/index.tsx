import { createFileRoute } from "@tanstack/react-router";
import { Journey } from "@/components/site/Journey";
import { MenuSection } from "@/components/site/MenuSection";
import {
  About,
  Contact,
  Events,
  Faq,
  Footer,
  Gallery,
  Offers,
  Ordering,
  Policies,
  Reservations,
  Reviews,
} from "@/components/site/Sections";
import { siteFromMatches } from "@/lib/settings";

export const Route = createFileRoute("/")({
  head: ({ matches }) => {
    const site = siteFromMatches(matches);
    const title = `${site.name} — ${site.tagline}`;
    return {
    meta: [
      { title },
      { name: "description", content: site.description },
      { property: "og:title", content: title },
      { property: "og:description", content: site.description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    };
  },
  component: Index,
});

function Index() {
  return (
    <main>
      <Journey />
      <About />
      <MenuSection />
      <Offers />
      <Ordering />
      <Reservations />
      <Gallery />
      <Events />
      <Reviews />
      <Contact />
      <Faq />
      <Policies />
      <Footer />
    </main>
  );
}
