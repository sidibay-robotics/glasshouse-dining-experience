import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { BasketLines, ModeToggle, TotalsTable } from "@/components/site/BasketSummary";
import { Field, firstErrors } from "@/components/site/Forms";
import { Footer } from "@/components/site/Sections";
import { useBasket } from "@/lib/basket";
import { formatPrice, site } from "@/lib/site";
import { submitOrder } from "@/lib/submissions.functions";
import { orderSchema, type OrderInput } from "@/lib/submissions.schema";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: `Checkout — ${site.name}` },
      { name: "description", content: `Review your basket and send your order to ${site.name} for delivery or collection.` },
      { property: "og:title", content: `Checkout — ${site.name}` },
      { property: "og:description", content: `Review your basket and send your order to ${site.name}.` },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Checkout,
});

function Checkout() {
  const basket = useBasket();
  const send = useServerFn(submitOrder);
  const [details, setDetails] = useState({ name: "", phone: "", email: "", address: "", notes: "" });
  const [clientToken, setClientToken] = useState(() => crypto.randomUUID());
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [reviewing, setReviewing] = useState(false);
  const [sent, setSent] = useState<{ reference: string; total: number; mode: string } | null>(null);
  const set = (key: keyof typeof details, value: string) => setDetails((d) => ({ ...d, [key]: value }));

  const payload = (): OrderInput => ({
  mode: basket.mode,
  ...details,
  clientToken,
  lines: basket.lines.map(({ itemId, quantity, selections, note }) => ({
    itemId,
    quantity,
    selections: selections ?? {},
    note: note ?? "",
  })),
 });

  const mutation = useMutation({
    mutationFn: (data: OrderInput) => send({ data }),
    onSuccess: (result) => {
      if (result.ok) {
        setSent({ reference: result.reference, total: basket.totals.total, mode: basket.mode });
         basket.clear();
        setClientToken(crypto.randomUUID());
      }
    },
  });

  const review = (e: FormEvent) => {
    e.preventDefault();
    const parsed = orderSchema.safeParse(payload());
    if (!parsed.success) {
      setErrors(firstErrors(parsed.error.issues));
      return;
    }
    setErrors({});
    setReviewing(true);
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      <main className="surface-pearl min-h-svh px-4 pt-28 pb-20 sm:px-8">
        <div className="mx-auto max-w-5xl">
          <p className="eyebrow">Online ordering</p>
          <h1 className="mt-3 text-5xl sm:text-6xl">{sent ? "Order received" : reviewing ? "Review your order" : "Checkout"}</h1>

          {sent ? (
            <div className="glass mt-10 rounded-3xl p-8 text-center">
              <CheckCircle2 className="mx-auto size-10 text-primary" />
              <p className="mt-4 text-lg">
                Your {sent.mode} order <strong>{sent.reference}</strong> for {formatPrice(sent.total)} has been saved for the restaurant.
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                Nothing has been charged: online payment is not connected, so payment is arranged with the restaurant.
              </p>
              <Button className="mt-6 rounded-full" asChild>
                <Link to="/" hash="menu">
                  Back to the menu
                </Link>
              </Button>
            </div>
          ) : basket.lines.length === 0 ? (
            <div className="glass mt-10 rounded-3xl p-10 text-center">
              <p className="font-display text-3xl">Your basket is empty</p>
              <p className="mt-2 text-muted-foreground">Choose dishes from the 3D table or the menu first.</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Button className="rounded-full" asChild>
                  <Link to="/" hash="table">
                    Go to the 3D table
                  </Link>
                </Button>
                <Button variant="outline" className="rounded-full" asChild>
                  <Link to="/" hash="menu">
                    Browse the menu
                  </Link>
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
              {reviewing ? (
                <div className="glass rounded-3xl p-6 sm:p-8">
                  <h2 className="text-3xl">Your details</h2>
                  <dl className="mt-4 divide-y text-sm">
                    {(
                      [
                        ["Order type", basket.mode === "delivery" ? "Delivery" : "Collection"],
                        ["Name", details.name],
                        ["Phone", details.phone],
                        ["Email", details.email],
                        ...(basket.mode === "delivery" ? ([["Delivery address", details.address]] as const) : []),
                        ["Order notes", details.notes || "None"],
                      ] as const
                    ).map(([k, v]) => (
                      <div key={k} className="grid grid-cols-[9rem_minmax(0,1fr)] gap-3 py-2.5">
                        <dt className="text-muted-foreground">{k}</dt>
                        <dd className="break-words">{v}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="mt-5 rounded-2xl bg-accent/60 p-4 text-sm text-accent-foreground">
                    Sending saves your order for the restaurant. No payment is taken online.
                  </p>
                  {mutation.data && !mutation.data.ok && (
                    <p role="alert" className="mt-4 text-sm text-destructive">
                      {mutation.data.error}
                    </p>
                  )}
                  {mutation.isError && (
                    <p role="alert" className="mt-4 text-sm text-destructive">
                      We couldn't send your order. Please try again.
                    </p>
                  )}
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Button variant="outline" className="rounded-full" disabled={mutation.isPending} onClick={() => setReviewing(false)}>
                      Change details
                    </Button>
                    <Button className="rounded-full" size="lg" disabled={mutation.isPending} onClick={() => mutation.mutate(payload())}>
                      {mutation.isPending ? "Sending…" : "Send order to the restaurant"}
                    </Button>
                  </div>
                </div>
              ) : (
                <form onSubmit={review} noValidate className="glass grid gap-5 rounded-3xl p-6 sm:grid-cols-2 sm:p-8">
                  <div className="sm:col-span-2">
                    <h2 className="mb-3 text-3xl">Delivery or collection</h2>
                    <ModeToggle />
                  </div>
                  <Field label="Name" error={errors["name"]}>
                    <Input autoComplete="name" value={details.name} onChange={(e) => set("name", e.target.value)} />
                  </Field>
                  <Field label="Phone" error={errors["phone"]}>
                    <Input type="tel" autoComplete="tel" value={details.phone} onChange={(e) => set("phone", e.target.value)} />
                  </Field>
                  <Field label="Email" error={errors["email"]} className="sm:col-span-2">
                    <Input type="email" autoComplete="email" value={details.email} onChange={(e) => set("email", e.target.value)} />
                  </Field>
                  {basket.mode === "delivery" && (
                    <Field label="Delivery address" error={errors["address"]} className="sm:col-span-2">
                      <Textarea autoComplete="street-address" rows={2} value={details.address} onChange={(e) => set("address", e.target.value)} />
                    </Field>
                  )}
                  <Field label="Order notes (optional)" className="sm:col-span-2">
                    <Textarea rows={2} maxLength={500} value={details.notes} onChange={(e) => set("notes", e.target.value)} />
                  </Field>
                  <Button type="submit" size="lg" className="rounded-full sm:col-span-2 sm:justify-self-start">
                    Review order
                  </Button>
                </form>
              )}

              <aside className="glass h-fit rounded-3xl p-6 sm:p-8">
                <h2 className="text-3xl">Your basket</h2>
                <BasketLines editable={!reviewing} />
                <div className="border-t pt-4">
                  <TotalsTable />
                </div>
              </aside>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
