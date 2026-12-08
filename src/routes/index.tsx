import { createFileRoute } from "@tanstack/react-router";
import { Journey } from "@/components/site/Journey";
import { MenuSection } from "@/components/site/MenuSection";
import { About, Contact, Events, Faq, Footer, Gallery, Offers, Ordering, Policies, Reservations, Reviews } from "@/components/site/Sections";
import { site } from "@/lib/site";

const title = `${site.name} — ${site.tagline} A 3D restaurant experience`;

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: site.description },
      { property: "og:title", content: title },
      { property: "og:description", content: site.description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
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
