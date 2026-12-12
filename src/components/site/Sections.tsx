import { Link } from "@tanstack/react-router";
import { Bike, Clock, MapPin, Phone, ShoppingBag, Sparkles, Store } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { useBasket } from "@/lib/basket";
import { menu } from "@/lib/menu";
import { formatPrice } from "@/lib/site";
import { useSite } from "@/hooks/use-site";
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
  const site = useSite();
  const facts = [
    ["Architecture", "A glass pavilion designed around light, space and reflection."],
    ["Atmosphere", "An intimate setting for memorable meals and meaningful moments."],
    ["Cuisine", "Modern cooking inspired by thoughtful ingredients and presentation."],
  ] as const;

  return (
    <section id="about" className="relative overflow-hidden bg-[#f2f0e9] px-5 py-28 text-[#202720] sm:px-10 lg:py-36">
      <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <div>
          <p className="text-xs tracking-[0.35em] text-primary uppercase">
            The {site.name} philosophy
          </p>
          <h2 className="mt-6 font-display text-5xl leading-[1.05] sm:text-7xl">
            More than a meal.
            <span className="block italic text-primary">An experience.</span>
          </h2>
          <p className="mt-7 max-w-xl text-base leading-8 text-[#626960]">
            {site.name} brings together considered architecture, inviting
            atmosphere and modern cooking. A place to discover new flavours,
            share good company and enjoy every detail.
          </p>

          <div className="mt-12 grid gap-7 sm:grid-cols-3">
            {facts.map(([title, description]) => (
              <div key={title} className="border-t border-[#b8b9ad] pt-5">
                <h3 className="font-display text-2xl">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-[#73796f]">
                  {description}
                </p>
              </div>
            ))}
          </div>
          <Demo>Restaurant concept description; replace with the venue's own story.</Demo>
        </div>

        <div className="relative">
          <img
            src={dining}
            alt={`${site.name} dining room`}
            loading="lazy"
            className="aspect-[4/5] w-full rounded-[2rem] object-cover shadow-2xl"
          />
          <div className="absolute -bottom-7 -left-3 rounded-2xl bg-[#202720] px-7 py-6 text-white shadow-xl sm:-left-8">
            <p className="text-[10px] tracking-[0.3em] text-white/60 uppercase">
              Discover the difference
            </p>
            <p className="mt-2 font-display text-2xl">Designed to linger.</p>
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
    <section id="offers" className="bg-[#e9e8df] px-5 py-28 sm:px-10 lg:py-36">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="text-xs tracking-[0.35em] text-primary uppercase">
              Thoughtfully selected
            </p>
            <h2 className="mt-4 font-display text-5xl sm:text-7xl">
              Special moments.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-7 text-muted-foreground">
            Discover seasonal experiences and selections created to make
            every visit a little more memorable.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {OFFERS.map((offer, index) => (
            <article
              key={offer.title}
              className="group relative flex min-h-72 flex-col justify-between overflow-hidden rounded-[1.75rem] bg-[#202720] p-8 text-white transition-transform duration-500 hover:-translate-y-2"
            >
              <div className="absolute -right-12 -top-12 size-44 rounded-full border border-white/10 transition-transform duration-700 group-hover:scale-125" />
              <div className="relative">
                <span className="text-xs tracking-[0.3em] text-white/50">
                  0{index + 1} / EXPERIENCE
                </span>
                <Sparkles className="mt-7 size-5 text-[#d3c5a2]" />
                <h3 className="mt-5 font-display text-3xl">{offer.title}</h3>
                <p className="mt-3 text-sm leading-6 text-white/65">
                  {offer.detail}
                </p>
              </div>
              <div className="relative mt-9 border-t border-white/15 pt-5">
                <p className="font-display text-4xl text-[#d3c5a2]">
                  {offer.price}
                </p>
                <p className="mt-2 text-[10px] tracking-[0.2em] text-white/50 uppercase">
                  {offer.when}
                </p>
              </div>
            </article>
          ))}
        </div>

        <Demo>Sample promotions and prices; confirm availability with the restaurant.</Demo>

        <div className="mt-24">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs tracking-[0.3em] text-primary uppercase">
                From our kitchen
              </p>
              <h3 className="mt-3 font-display text-4xl sm:text-5xl">
                Featured dishes
              </h3>
            </div>
            <a
              href="#menu"
              className="hidden text-sm text-primary underline-offset-4 hover:underline sm:block"
            >
              Explore full menu ↗
            </a>
          </div>

          <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((item) => (
              <DishCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Ordering() {
  const site = useSite();
  const { setOpen, count } = useBasket();
  return (
    <section id="order" className="surface-pearl px-4 py-24 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <Heading eyebrow="Online ordering" title="Delivery or collection" text="Explore the menu, personalise your dishes, build your basket and send your order to the restaurant." />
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
  const site = useSite();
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
  const site = useSite();
  return (
    <section id="gallery" className="bg-[#202720] px-5 py-28 text-white sm:px-10 lg:py-36">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="text-xs tracking-[0.35em] text-[#d3c5a2] uppercase">
              A visual introduction
            </p>
            <h2 className="mt-4 font-display text-5xl sm:text-7xl">
              The art of atmosphere.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-7 text-white/55">
            A glimpse into the spaces, details and dishes that define
            the {site.name} experience.
          </p>
        </div>

        <div className="mt-12 grid auto-rows-[13rem] grid-cols-2 gap-3 sm:auto-rows-[18rem] sm:grid-cols-3 lg:grid-cols-4">
          {GALLERY.map((item, index) => (
            <div
              key={item.alt}
              className={`group relative overflow-hidden rounded-2xl ${item.span}`}
            >
              <img
                src={item.src}
                alt={item.alt}
                loading="lazy"
                decoding="async"
                className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-80" />
              <span className="absolute bottom-4 left-4 text-[10px] tracking-[0.2em] text-white/85 uppercase">
                {site.name} / 0{index + 1}
              </span>
            </div>
          ))}
        </div>

        <p className="mt-6 text-xs text-white/40">
          Concept imagery for this demonstration, not verified photographs of an existing venue.
        </p>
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
  const site = useSite();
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
          {site.customAddress ? (
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.address.join(", "))}`}
              target="_blank"
              rel="noreferrer"
              className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              <MapPin className="size-4" />
              Get directions
            </a>
          ) : (
            <Demo>Address, phone, email and hours are placeholders for demonstration and are not real contact details.</Demo>
          )}
        </div>
        {/* The built-in map shows the demonstration location only, so it goes once the restaurant enters its own address. */}
        {!site.customAddress && (
          <div className="overflow-hidden rounded-[2rem] border border-white/70 shadow-glass">
            <iframe
              title="Map showing the demonstration location"
              loading="lazy"
              className="h-80 w-full lg:h-full lg:min-h-[26rem]"
              src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat}%2C${lon}`}
            />
          </div>
        )}
      </div>
    </section>
  );
}

const FAQS = [
  ["How do I choose my dishes?", "Explore the menu, open a dish to see its details, customise your selections and add your choices to your basket."],
  ["Is my order paid for online?", "No. Online payment is not connected. Sending an order saves it for the restaurant, and payment is arranged with them."],
  ["Is my table confirmed when I send a booking request?", "Not yet. The form saves your request; the restaurant confirms availability with you directly."],
  ["Can I change a dish?", "Yes. Choose Customise on any dish to pick sizes, extras, sides, sauces and add special instructions. Prices update as you choose."],
  ["Where do I find allergen information?", "Every dish lists its ingredients, allergens and dietary labels. The current menu is demonstration content, so always check with the restaurant."],
  ["Can I browse the restaurant on my phone?", "YES. The website is designed to adapt to phones, tablets and desktop screems."],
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
  const site = useSite();
  return (
    <footer className="bg-[#171d19] px-5 pb-8 pt-20 text-[#f4f1e8] sm:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-14 border-b border-white/15 pb-14 md:grid-cols-[1.3fr_1fr] md:gap-20">
          <div>
            <div className="flex items-center gap-3">
              <BrandMark className="size-9 text-[#d5c9a9]" />
              <span className="font-display text-3xl tracking-[0.28em]">
                {site.name}
              </span>
            </div>

            <p className="mt-5 font-display text-xl tracking-[0.2em] text-[#d5c9a9] uppercase">
              {site.tagline}
            </p>

            <p className="mt-6 max-w-md text-sm leading-8 text-white/60">
              A considered approach to dining, bringing together thoughtful
              cooking, distinctive architecture and memorable experiences.
            </p>

            <a
              href="#top"
              className="mt-8 inline-flex items-center gap-3 text-xs tracking-[0.2em] text-[#d5c9a9] uppercase transition-colors hover:text-white"
            >
              Back to the beginning
              <span aria-hidden="true">↑</span>
            </a>
          </div>

          <div>
            <p className="mb-6 text-[10px] tracking-[0.3em] text-[#d5c9a9] uppercase">
              Explore {site.name}
            </p>

            <nav
              aria-label="Footer navigation"
              className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3"
            >
              {NAV.map((item) => (
                <Link
                  key={item.hash}
                  to="/"
                  hash={item.hash}
                  className="text-sm text-white/65 transition-colors hover:text-white"
                >
                  {item.label}
                </Link>
              ))}

              <Link
                to="/checkout"
                className="text-sm text-white/65 transition-colors hover:text-white"
              >
                Checkout
              </Link>
            </nav>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 pt-7 text-xs text-white/40 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {site.name}. All rights reserved.
          </p>

          <p className="tracking-[0.18em] uppercase">
            Dining · Architecture · Experience
          </p>
        </div>

        <p className="mt-5 text-[10px] leading-6 text-white/35">
          Demonstration website. Menu, prices, contact details and policies
          should be verified before commercial use.
        </p>
      </div>
    </footer>
  );
}
