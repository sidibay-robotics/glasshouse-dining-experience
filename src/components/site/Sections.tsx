import { Link } from "@tanstack/react-router";
import { Bike, Clock, MapPin, Phone, ShoppingBag, Sparkles, Store } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { useBasket } from "@/lib/basket";
import { menu } from "@/lib/menu";
import { formatPrice, site } from "@/lib/site";
import exterior from "@/assets/menu/gallery-exterior.webp";
import dining from "@/assets/menu/gallery-dining.webp";
import privateRoom from "@/assets/menu/gallery-private.webp";
import seafood from "@/assets/menu/seafood-platter.webp";
import dessert from "@/assets/menu/chocolate-dome.webp";
import spritz from "@/assets/menu/spritz.webp";
import { BrandMark, NAV } from "./Header";
import { EnquiryForm, ReservationForm } from "./Forms";
import { DishCard } from "./MenuSection";

function Heading({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return (
    <div className="max-w-2xl">
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="mt-3 text-5xl sm:text-6xl">{title}</h2>
      {text && <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{text}</p>}
    </div>
  );
}

function Demo({ children }: { children: string }) {
  return <p className="mt-3 text-xs text-muted-foreground">{children}</p>;
}

export function About() {
  const facts = [
    ["Glass pavilion", "A single hall wrapped in floor-to-ceiling glass beneath a floating roof."],
    ["One central table", "The room is arranged around a round table under an open oculus."],
    ["Charcoal & dough", "A kitchen built around a charcoal grill and a slow-proved dough room."],
  ] as const;
  return (
    <section id="about" className="surface-pearl px-4 py-24 sm:px-8">
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-2 lg:items-center">
        <div>
          <Heading
            eyebrow="About the restaurant"
            title="Architecture you can taste"
            text={`${site.name} is a restaurant concept where the building is part of the meal: light, reflection and calm, with a menu of confident modern cooking.`}
          />
          <dl className="mt-10 grid gap-6 sm:grid-cols-3">
            {facts.map(([k, v]) => (
              <div key={k} className="border-t border-primary/30 pt-4">
                <dt className="font-display text-2xl">{k}</dt>
                <dd className="mt-2 text-sm text-muted-foreground">{v}</dd>
              </div>
            ))}
          </dl>
          <Demo>Concept description for demonstration; replace with the restaurant's own story.</Demo>
        </div>
        <div className="relative">
          <img src={dining} alt="The dining hall with glass walls and round tables" width={1400} height={875} loading="lazy" className="rounded-[2rem] object-cover shadow-glass" />
          <div className="glass absolute -bottom-6 left-6 hidden rounded-2xl p-5 sm:block">
            <p className="eyebrow">Open daily</p>
            <p className="mt-1 font-display text-2xl">From 12:00</p>
          </div>
        </div>
      </div>
    </section>
  );
}

const OFFERS = [
  { title: "Glasshouse Lunch", detail: "Two courses from the starters and pasta sections.", price: "$29", when: "Monday – Friday, 12:00 – 15:00" },
  { title: "Table for Two", detail: "Seafood platter, two mains and two desserts to share.", price: "$95", when: "Sunday – Thursday evenings" },
  { title: "Collection Hour", detail: "A house cooler with every collected pizza or burger.", price: "Included", when: "Daily, 17:00 – 18:00" },
] as const;

export function Offers() {
  const featured = menu.filter((m) => m.featured);
  return (
    <section id="offers" className="px-4 py-24 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <Heading eyebrow="Special offers" title="This season" />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {OFFERS.map((o) => (
            <article key={o.title} className="surface-pearl relative overflow-hidden rounded-3xl border border-white/70 p-7 shadow-soft">
              <Sparkles className="size-5 text-primary" />
              <h3 className="mt-4 text-3xl">{o.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{o.detail}</p>
              <p className="mt-6 font-display text-4xl text-primary">{o.price}</p>
              <p className="mt-1 text-xs tracking-widest text-muted-foreground uppercase">{o.when}</p>
            </article>
          ))}
        </div>
        <Demo>Sample promotions shown for information: they are not applied to the basket automatically.</Demo>

        <div className="mt-16 flex items-center gap-4">
          <h3 className="text-3xl">Featured dishes</h3>
          <div className="hairline flex-1" />
        </div>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((m) => (
            <DishCard key={m.id} item={m} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function Ordering() {
  const { setOpen, count } = useBasket();
  return (
    <section id="order" className="surface-pearl px-4 py-24 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <Heading eyebrow="Online ordering" title="Delivery or collection" text="Build your basket from the 3D table or the menu, tailor each dish, then send your order to the restaurant." />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <div className="glass rounded-3xl p-7">
            <Store className="size-6 text-primary" />
            <h3 className="mt-4 text-3xl">Collection</h3>
            <p className="mt-2 text-sm text-muted-foreground">Collect from the reception desk. No collection fee.</p>
          </div>
          <div className="glass rounded-3xl p-7">
            <Bike className="size-6 text-primary" />
            <h3 className="mt-4 text-3xl">Delivery</h3>
            <p className="mt-2 text-sm text-muted-foreground">A flat delivery fee of {formatPrice(site.deliveryFeePence)} is added at checkout.</p>
          </div>
          <div className="glass rounded-3xl p-7">
            <ShoppingBag className="size-6 text-primary" />
            <h3 className="mt-4 text-3xl">Your basket</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              {count === 0 ? "Your basket is empty." : `${count} ${count === 1 ? "item" : "items"} ready to review.`} Payment is arranged with the restaurant; nothing is charged online.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button className="rounded-full" onClick={() => setOpen(true)}>
                Open basket
              </Button>
              <Button variant="outline" className="rounded-full" asChild>
                <Link to="/checkout">Checkout</Link>
              </Button>
            </div>
          </div>
        </div>
        <Demo>Fees shown are demonstration values. Delivery areas and times are set by the restaurant.</Demo>
      </div>
    </section>
  );
}

export function Reservations() {
  return (
    <section id="reservations" className="px-4 py-24 sm:px-8">
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div>
          <Heading eyebrow="Reservations" title="Request a table" text="Tell us when you would like to come. Your request is saved and the restaurant confirms it with you directly." />
          <ul className="mt-8 space-y-3 text-sm text-muted-foreground">
            {site.hours.map((h) => (
              <li key={h.days} className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 border-b pb-3">
                <span>{h.days}</span>
                <span className="text-foreground tabular-nums">{h.time}</span>
              </li>
            ))}
          </ul>
          <Demo>Live table availability is not connected, so no times are shown as free or taken.</Demo>
        </div>
        <ReservationForm />
      </div>
    </section>
  );
}

const GALLERY = [
  { src: exterior, alt: "The glass pavilion and reflecting pool by day", span: "sm:col-span-2 sm:row-span-2" },
  { src: seafood, alt: "Chilled seafood platter", span: "" },
  { src: dessert, alt: "Dark chocolate dome dessert", span: "" },
  { src: privateRoom, alt: "The private dining room set for twelve", span: "sm:col-span-2" },
  { src: spritz, alt: "Glasshouse spritz in a crystal glass", span: "" },
  { src: dining, alt: "The main dining hall", span: "sm:col-span-3 lg:col-span-1" },
] as const;

export function Gallery() {
  return (
    <section id="gallery" className="surface-pearl px-4 py-24 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <Heading eyebrow="Gallery" title="Light, glass, table" />
        <div className="mt-10 grid auto-rows-[11rem] grid-cols-2 gap-3 sm:auto-rows-[13rem] sm:grid-cols-3 lg:grid-cols-4">
          {GALLERY.map((g) => (
            <img key={g.alt} src={g.src} alt={g.alt} loading="lazy" decoding="async" className={`size-full rounded-3xl object-cover shadow-soft ${g.span}`} />
          ))}
        </div>
        <Demo>Concept imagery created for this demonstration, not photographs of an existing venue.</Demo>
      </div>
    </section>
  );
}

export function Events() {
  const services = [
    ["Private dining", "A glass-walled room for up to twelve at one long table."],
    ["Whole-venue events", "The hall and garden terrace for receptions and launches."],
    ["Catering", "The kitchen's signature plates, served at your own venue."],
  ] as const;
  return (
    <section id="events" className="px-4 py-24 sm:px-8">
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-2">
        <div>
          <Heading eyebrow="Catering & private events" title="Yours for the evening" text="Share a few details and the events team will come back to you with ideas and a quote." />
          <img src={privateRoom} alt="Private dining room" loading="lazy" width={1400} height={875} className="mt-8 rounded-[2rem] object-cover shadow-glass" />
          <dl className="mt-8 grid gap-5 sm:grid-cols-3">
            {services.map(([k, v]) => (
              <div key={k} className="border-t border-primary/30 pt-4">
                <dt className="font-display text-2xl">{k}</dt>
                <dd className="mt-2 text-sm text-muted-foreground">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="lg:pt-24">
          <EnquiryForm />
        </div>
      </div>
    </section>
  );
}

export function Reviews() {
  return (
    <section id="reviews" className="surface-pearl px-4 py-24 sm:px-8">
      <div className="mx-auto max-w-3xl text-center">
        <p className="eyebrow">Customer reviews</p>
        <h2 className="mt-3 text-5xl sm:text-6xl">In guests' words</h2>
        <div className="glass mt-10 rounded-3xl p-10">
          <BrandMark className="mx-auto size-10 text-primary" />
          <p className="mt-5 font-display text-2xl">Guest reviews will appear here</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Only genuine testimonials supplied by the restaurant are shown, so this space stays empty until they are provided.
          </p>
        </div>
      </div>
    </section>
  );
}

export function Contact() {
  const { lat, lon } = site.map;
  const bbox = `${lon - 0.008}%2C${lat - 0.005}%2C${lon + 0.008}%2C${lat + 0.005}`;
  return (
    <section id="contact" className="px-4 py-24 sm:px-8">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div>
          <Heading eyebrow="Contact & location" title="Find us" />
          <ul className="mt-8 space-y-6 text-sm">
            <li className="grid grid-cols-[auto_minmax(0,1fr)] gap-4">
              <MapPin className="size-5 text-primary" />
              <address className="not-italic">
                {site.address.map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
              </address>
            </li>
            <li className="grid grid-cols-[auto_minmax(0,1fr)] gap-4">
              <Phone className="size-5 text-primary" />
              <div>
                <span className="block">{site.phone}</span>
                <span className="block break-all text-muted-foreground">{site.email}</span>
              </div>
            </li>
            <li className="grid grid-cols-[auto_minmax(0,1fr)] gap-4">
              <Clock className="size-5 text-primary" />
              <ul className="space-y-1">
                {site.hours.map((h) => (
                  <li key={h.days}>
                    {h.days}: <span className="text-muted-foreground tabular-nums">{h.time}</span>
                  </li>
                ))}
              </ul>
            </li>
          </ul>
          <Demo>Address, phone, email and hours are placeholders for demonstration and are not real contact details.</Demo>
        </div>
        <div className="overflow-hidden rounded-[2rem] border border-white/70 shadow-glass">
          <iframe
            title="Map showing the demonstration location"
            loading="lazy"
            className="h-80 w-full lg:h-full lg:min-h-[26rem]"
            src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat}%2C${lon}`}
          />
        </div>
      </div>
    </section>
  );
}

const FAQS = [
  ["How does the 3D table work?", "Scroll through the restaurant until you reach the central table. Drag sideways to turn it, tap a dish to see its details, then add it to your basket."],
  ["Is my order paid for online?", "No. Online payment is not connected. Sending an order saves it for the restaurant, and payment is arranged with them."],
  ["Is my table confirmed when I send a booking request?", "Not yet. The form saves your request; the restaurant confirms availability with you directly."],
  ["Can I change a dish?", "Yes. Choose Customise on any dish to pick sizes, extras, sides, sauces and add special instructions. Prices update as you choose."],
  ["Where do I find allergen information?", "Every dish lists its ingredients, allergens and dietary labels. The current menu is demonstration content, so always check with the restaurant."],
  ["The 3D scene is slow on my device. What can I do?", "The site automatically uses a lighter 3D mode on phones and less powerful devices, and switches to photographs if 3D is not supported."],
] as const;

export function Faq() {
  return (
    <section id="faq" className="surface-pearl px-4 py-24 sm:px-8">
      <div className="mx-auto max-w-3xl">
        <Heading eyebrow="Frequently asked questions" title="Good to know" />
        <Accordion type="single" collapsible className="mt-8">
          {FAQS.map(([q, a]) => (
            <AccordionItem key={q} value={q}>
              <AccordionTrigger className="text-left font-display text-xl font-normal">{q}</AccordionTrigger>
              <AccordionContent className="text-base text-muted-foreground">{a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

const POLICIES = [
  ["Bookings", "Booking requests are held as pending until the restaurant confirms them. Please tell us about changes as early as you can."],
  ["Orders", "Orders are prepared once the restaurant accepts them. Collection and delivery times are confirmed by the restaurant."],
  ["Allergens", "Dishes are prepared in a kitchen that handles all major allergens. Tell the team about any allergy before ordering."],
  ["Your details", "Contact details you send with an order, booking or enquiry are used only to handle that request."],
] as const;

export function Policies() {
  return (
    <section id="policies" className="px-4 py-24 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <Heading eyebrow="Restaurant policies" title="How we work" />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {POLICIES.map(([k, v]) => (
            <article key={k} className="rounded-3xl border border-white/70 bg-card p-6 shadow-soft">
              <h3 className="text-2xl">{k}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{v}</p>
            </article>
          ))}
        </div>
        <Demo>Sample policy wording; replace with the restaurant's own terms before launch.</Demo>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="border-t bg-secondary px-4 py-14 sm:px-8">
      <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div>
          <div className="flex items-center gap-3 text-primary">
            <BrandMark />
            <span className="font-display text-2xl tracking-[0.3em] text-foreground">{site.name}</span>
          </div>
          <p className="mt-2 font-display text-lg tracking-[0.2em] text-primary uppercase">{site.tagline}</p>
          <p className="mt-4 max-w-sm text-sm text-muted-foreground">
            Menu, prices, contact details and policies on this site are editable demonstration content.
          </p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-4">
          {NAV.map((n) => (
            <Link key={n.hash} to="/" hash={n.hash} className="text-muted-foreground transition-colors hover:text-primary">
              {n.label}
            </Link>
          ))}
          <Link to="/checkout" className="text-muted-foreground transition-colors hover:text-primary">
            Checkout
          </Link>
        </nav>
      </div>
      <p className="mx-auto mt-10 max-w-7xl text-xs text-muted-foreground">© {site.name}. All rights reserved.</p>
    </footer>
  );
}
