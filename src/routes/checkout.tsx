import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  BasketLines,
  ModeToggle,
  TotalsTable,
} from "@/components/site/BasketSummary";
import { Field, firstErrors } from "@/components/site/Forms";
import { Footer } from "@/components/site/Sections";

import { useBasket } from "@/lib/basket";
import { findItem } from "@/lib/menu";
import {
  describeSelections,
  lineTotal,
  type BasketLine,
  type OrderMode,
  type Totals,
} from "@/lib/pricing";
import { formatPrice, site } from "@/lib/site";
import { mergeSite } from "@/lib/settings";
import { getPublicSettings } from "@/lib/settings.functions";
import { siteFromMatches } from "@/lib/settings";
import { submitOrder } from "@/lib/submissions.functions";
import { orderSchema, type OrderInput } from "@/lib/submissions.schema";

type CustomerDetails = {
  name: string;
  phone: string;
  email: string;
  address: string;
  notes: string;
};

type Receipt = {
  reference: string;
  total: number;
  mode: OrderMode;
  lines: BasketLine[];
  totals: Totals;
  details: CustomerDetails;
};

export const Route = createFileRoute("/checkout")({
  head: ({ matches }) => {
    const shown = siteFromMatches(matches);
    return {
    meta: [
      { title: `Checkout — ${shown.name}` },
      {
        name: "description",
        content: `Review your basket and send your order to ${shown.name} for delivery or collection.`,
      },
      { property: "og:title", content: `Checkout — ${shown.name}` },
      {
        property: "og:description",
        content: `Review your basket and send your order to ${shown.name}.`,
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  };
  },
  component: Checkout,
});

function Checkout() {
  const basket = useBasket();
  const send = useServerFn(submitOrder);

  const settingsQuery = useQuery({
    queryKey: ["public-settings"],
    queryFn: async () => mergeSite(await getPublicSettings()),
  });

  const restaurant = settingsQuery.data ?? mergeSite(null);

  const [details, setDetails] = useState<CustomerDetails>({
    name: "",
    phone: "",
    email: "",
    address: "",
    notes: "",
  });

  const [clientToken, setClientToken] = useState(() => crypto.randomUUID());
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [reviewing, setReviewing] = useState(false);
  const [sent, setSent] = useState<Receipt | null>(null);

  const set = (key: keyof CustomerDetails, value: string) => {
    setDetails((current) => ({ ...current, [key]: value }));
  };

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
    mutationFn: (variables: { input: OrderInput; receipt: Omit<Receipt, "reference"> }) =>
      send({ data: variables.input }),

    onSuccess: (result, variables) => {
      if (result.ok) {
        setSent({
          ...variables.receipt,
          reference: result.reference,
        });

        basket.clear();
        setClientToken(crypto.randomUUID());
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
  });

  const review = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const parsed = orderSchema.safeParse(payload());

    if (!parsed.success) {
      setErrors(firstErrors(parsed.error.issues));
      return;
    }

    setErrors({});
    setReviewing(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submit = () => {
    const input = payload();

    const parsed = orderSchema.safeParse(input);

    if (!parsed.success) {
      setErrors(firstErrors(parsed.error.issues));
      setReviewing(false);
      return;
    }

    const receipt = {
      total: basket.totals.total,
      mode: basket.mode,
      lines: basket.lines.map((line) => ({
        ...line,
        selections: { ...(line.selections ?? {}) },
        note: line.note ?? "",
      })),
      totals: { ...basket.totals },
      details: { ...details },
    };

    mutation.mutate({
      input: parsed.data,
      receipt,
    });
  };

  return (
    <>
      <main className="surface-pearl min-h-svh px-4 pt-28 pb-20 sm:px-8">
        <div className="mx-auto max-w-5xl">
          <p className="eyebrow">Online ordering</p>

          <h1 className="mt-3 text-5xl sm:text-6xl">
            {sent
              ? "Order received"
              : reviewing
                ? "Review your order"
                : "Checkout"}
          </h1>

          {sent ? (
            <div className="glass mt-10 rounded-3xl p-6 sm:p-8">
              <div className="text-center">
                <CheckCircle2 className="mx-auto size-10 text-primary" />

                <h2 className="mt-4 text-3xl">Thank you for your order.</h2>

                <p className="mt-2 text-muted-foreground">
                  Your order has been saved for the restaurant.
                </p>

                <div className="mt-5 rounded-2xl bg-accent/60 p-4">
                  <p className="text-sm text-muted-foreground">Order reference</p>
                  <p className="mt-1 text-2xl font-semibold tracking-wide">
                    {sent.reference}
                  </p>

                  <p className="mt-3 text-sm text-muted-foreground">
                    Order total
                  </p>
                  <p className="text-2xl font-semibold tabular-nums">
                    {formatPrice(sent.total)}
                  </p>
                </div>
              </div>

              <div className="mt-8 border-t pt-6">
                <h3 className="text-2xl">Order receipt</h3>

                <div className="mt-4 divide-y">
                  {sent.lines.map((line) => {
                    const item = findItem(line.itemId);

                    if (!item) return null;

                    const options = describeSelections(
                      item,
                      line.selections ?? {},
                    );

                    return (
                      <div
                        key={line.lineId}
                        className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-4"
                      >
                        <div className="min-w-0">
                          <p className="font-medium">
                            {line.quantity} × {item.name}
                          </p>

                          {options.length > 0 && (
                            <p className="mt-1 text-sm text-muted-foreground">
                              {options.join(", ")}
                            </p>
                          )}

                          {line.note && (
                            <p className="mt-1 text-sm italic text-muted-foreground">
                              Note: {line.note}
                            </p>
                          )}
                        </div>

                        <p className="tabular-nums">
                          {formatPrice(lineTotal(item, line))}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4 border-t pt-4">
                  <dl className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Subtotal</dt>
                      <dd>{formatPrice(sent.totals.subtotal)}</dd>
                    </div>

                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">
                        {sent.mode === "delivery" ? "Delivery fee" : "Collection"}
                      </dt>
                      <dd>
                        {sent.mode === "collection"
                          ? "Free"
                          : formatPrice(sent.totals.deliveryFee)}
                      </dd>
                    </div>

                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Sales tax</dt>
                      <dd>{formatPrice(sent.totals.tax)}</dd>
                    </div>

                    <div className="flex justify-between border-t pt-3 text-base font-semibold">
                      <dt>Total</dt>
                      <dd>{formatPrice(sent.totals.total)}</dd>
                    </div>
                  </dl>
                </div>
              </div>

              <div className="mt-8 border-t pt-6">
                <h3 className="text-2xl">Customer details</h3>

                <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-muted-foreground">Name</dt>
                    <dd className="mt-1">{sent.details.name}</dd>
                  </div>

                  <div>
                    <dt className="text-muted-foreground">Phone</dt>
                    <dd className="mt-1">{sent.details.phone}</dd>
                  </div>

                  <div>
                    <dt className="text-muted-foreground">Email</dt>
                    <dd className="mt-1 break-words">{sent.details.email}</dd>
                  </div>

                  <div>
                    <dt className="text-muted-foreground">Order type</dt>
                    <dd className="mt-1 capitalize">{sent.mode}</dd>
                  </div>

                  {sent.mode === "delivery" && (
                    <div className="sm:col-span-2">
                      <dt className="text-muted-foreground">Delivery address</dt>
                      <dd className="mt-1">{sent.details.address}</dd>
                    </div>
                  )}

                  {sent.details.notes && (
                    <div className="sm:col-span-2">
                      <dt className="text-muted-foreground">Order notes</dt>
                      <dd className="mt-1">{sent.details.notes}</dd>
                    </div>
                  )}
                </dl>
              </div>

              <div className="mt-8 rounded-2xl bg-accent/60 p-5">
                <h3 className="font-medium">
                  {sent.mode === "delivery"
                    ? "Delivery information"
                    : "Collection information"}
                </h3>

                <p className="mt-2 text-sm text-muted-foreground">
                  {sent.mode === "delivery"
                    ? restaurant.deliveryInfo ||
                      "The restaurant will contact you to confirm delivery arrangements."
                    : restaurant.collectionInfo ||
                      "The restaurant will contact you to confirm collection arrangements."}
                </p>

                <p className="mt-4 text-sm font-medium">
                  Payment has not been taken online.
                </p>

                <p className="mt-1 text-sm text-muted-foreground">
                  Please arrange payment directly with the restaurant.
                </p>
              </div>

              <div className="mt-8 border-t pt-6">
                <h3 className="text-2xl">Restaurant contact</h3>

                <p className="mt-3 text-sm font-medium">{restaurant.name}</p>

                {restaurant.address.map((line, index) => (
                  <p key={index} className="mt-1 text-sm text-muted-foreground">
                    {line}
                  </p>
                ))}

                <div className="mt-3 space-y-2 text-sm">
                  {restaurant.phone && (
                    <p>
                      Phone:{" "}
                      <a
                        href={`tel:${restaurant.phone}`}
                        className="underline underline-offset-4"
                      >
                        {restaurant.phone}
                      </a>
                    </p>
                  )}

                  {restaurant.email && (
                    <p>
                      Email:{" "}
                      <a
                        href={`mailto:${restaurant.email}`}
                        className="break-words underline underline-offset-4"
                      >
                        {restaurant.email}
                      </a>
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-8 text-center">
                <Button className="rounded-full" asChild>
                  <Link to="/" hash="menu">
                    Back to the menu
                  </Link>
                </Button>
              </div>
            </div>
          ) : basket.lines.length === 0 ? (
            <div className="glass mt-10 rounded-3xl p-10 text-center">
              <p className="font-display text-3xl">Your basket is empty</p>

              <p className="mt-2 text-muted-foreground">
                Choose dishes from the menu first.
              </p>

              <Button className="mt-6 rounded-full" asChild>
                <Link to="/" hash="menu">
                  Browse the menu
                </Link>
              </Button>
            </div>
          ) : (
            <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
              {reviewing ? (
                <div className="glass rounded-3xl p-6 sm:p-8">
                  <h2 className="text-3xl">Your details</h2>

                  <dl className="mt-4 divide-y text-sm">
                    {(
                      [
                        [
                          "Order type",
                          basket.mode === "delivery" ? "Delivery" : "Collection",
                        ],
                        ["Name", details.name],
                        ["Phone", details.phone],
                        ["Email", details.email],
                        ...(basket.mode === "delivery"
                          ? ([["Delivery address", details.address]] as const)
                          : []),
                        ["Order notes", details.notes || "None"],
                      ] as const
                    ).map(([label, value]) => (
                      <div
                        key={label}
                        className="grid grid-cols-[9rem_minmax(0,1fr)] gap-3 py-2.5"
                      >
                        <dt className="text-muted-foreground">{label}</dt>
                        <dd className="break-words">{value}</dd>
                      </div>
                    ))}
                  </dl>

                  <p className="mt-5 rounded-2xl bg-accent/60 p-4 text-sm text-accent-foreground">
                    Sending saves your order for the restaurant. No payment is
                    taken online.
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
                    <Button
                      variant="outline"
                      className="rounded-full"
                      disabled={mutation.isPending}
                      onClick={() => setReviewing(false)}
                    >
                      Change details
                    </Button>

                    <Button
                      className="rounded-full"
                      size="lg"
                      disabled={mutation.isPending}
                      onClick={submit}
                    >
                      {mutation.isPending
                        ? "Sending…"
                        : "Send order to the restaurant"}
                    </Button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={review}
                  noValidate
                  className="glass grid gap-5 rounded-3xl p-6 sm:grid-cols-2 sm:p-8"
                >
                  <div className="sm:col-span-2">
                    <h2 className="mb-3 text-3xl">Delivery or collection</h2>
                    <ModeToggle />
                  </div>

                  <Field label="Name" error={errors["name"]}>
                    <Input
                      autoComplete="name"
                      value={details.name}
                      onChange={(event) => set("name", event.target.value)}
                    />
                  </Field>

                  <Field label="Phone" error={errors["phone"]}>
                    <Input
                      type="tel"
                      autoComplete="tel"
                      value={details.phone}
                      onChange={(event) => set("phone", event.target.value)}
                    />
                  </Field>

                  <Field
                    label="Email"
                    error={errors["email"]}
                    className="sm:col-span-2"
                  >
                    <Input
                      type="email"
                      autoComplete="email"
                      value={details.email}
                      onChange={(event) => set("email", event.target.value)}
                    />
                  </Field>

                  {basket.mode === "delivery" && (
                    <Field
                      label="Delivery address"
                      error={errors["address"]}
                      className="sm:col-span-2"
                    >
                      <Textarea
                        autoComplete="street-address"
                        rows={2}
                        value={details.address}
                        onChange={(event) =>
                          set("address", event.target.value)
                        }
                      />
                    </Field>
                  )}

                  <Field
                    label="Order notes (optional)"
                    className="sm:col-span-2"
                  >
                    <Textarea
                      rows={2}
                      maxLength={500}
                      value={details.notes}
                      onChange={(event) => set("notes", event.target.value)}
                    />
                  </Field>

                  <Button
                    type="submit"
                    size="lg"
                    className="rounded-full sm:col-span-2 sm:justify-self-start"
                  >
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
