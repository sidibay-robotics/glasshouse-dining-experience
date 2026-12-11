// Online payments. The rest of the app talks to this file only, so another provider can be added
// beside Stripe without touching checkout or the dashboard. Rules that never bend:
// - an order becomes "paid" only after the provider itself confirms it to the server;
// - the amount charged is the total the server calculated when the order was saved;
// - card details are entered on the provider's own page and never reach this app.
import { getRequest } from "@tanstack/react-start/server";
import type { OrderItem } from "./admin.types";
import { notifyOrderEvent } from "./notifications.server";
import type { PaymentStatus } from "./order-status";
import { stripe, stripeKeys } from "./payments/stripe.server";

const PROVIDER = "stripe";
const UNPAID_REASON = "Online payment was not completed";

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

/** The public address the customer or administrator is using, for return links. */
export function requestOrigin(): string {
  const request = getRequest();
  const origin = request.headers.get("origin");
  if (origin && /^https?:\/\/[^/]+$/.test(origin)) return origin;
  return new URL(request.url).origin;
}

type Connection = { accountId: string; country: string | null; chargesEnabled: boolean; detailsSubmitted: boolean };

async function getConnection(): Promise<Connection | null> {
  const db = await admin();
  const { data } = await db.from("payment_connections").select("account_id, country, charges_enabled, details_submitted").eq("provider", PROVIDER).maybeSingle();
  if (!data) return null;
  return { accountId: data.account_id, country: data.country, chargesEnabled: data.charges_enabled, detailsSubmitted: data.details_submitted };
}

function missingKeys(): string[] {
  const keys = stripeKeys();
  const missing: string[] = [];
  if (!keys.secret) missing.push("STRIPE_SECRET_KEY");
  if (!keys.webhook) missing.push("STRIPE_WEBHOOK_SECRET");
  return missing;
}

/** Customers are offered "Pay online" only when every part is really in place. */
export async function onlinePaymentsAvailable(): Promise<boolean> {
  if (missingKeys().length) return false;
  const connection = await getConnection();
  return Boolean(connection?.chargesEnabled);
}

export type PaymentSetup = {
  provider: string;
  providerLabel: string;
  missingKeys: string[];
  connected: boolean;
  accountId: string | null;
  country: string | null;
  detailsSubmitted: boolean;
  chargesEnabled: boolean;
  acceptingPayments: boolean;
  webhookPath: string;
};

export async function paymentSetup(): Promise<PaymentSetup> {
  const missing = missingKeys();
  const connection = await getConnection();
  return {
    provider: PROVIDER,
    providerLabel: "Stripe",
    missingKeys: missing,
    connected: Boolean(connection),
    accountId: connection?.accountId ?? null,
    country: connection?.country ?? null,
    detailsSubmitted: connection?.detailsSubmitted ?? false,
    chargesEnabled: connection?.chargesEnabled ?? false,
    acceptingPayments: missing.length === 0 && Boolean(connection?.chargesEnabled),
    webhookPath: "/api/public/payments/stripe",
  };
}

type StripeAccount = { id: string; country?: string | null; charges_enabled?: boolean; details_submitted?: boolean };

async function saveAccount(account: StripeAccount): Promise<void> {
  const db = await admin();
  const { error } = await db.from("payment_connections").upsert(
    {
      provider: PROVIDER,
      account_id: account.id,
      country: account.country ?? null,
      charges_enabled: account.charges_enabled === true,
      details_submitted: account.details_submitted === true,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "provider" },
  );
  if (error) throw new Error("The payment connection could not be saved");
}

type Result<T> = ({ ok: true } & T) | { ok: false; error: string };

/** Creates (once) the restaurant's own Stripe account and returns Stripe's onboarding link. */
export async function startOnboarding(origin: string): Promise<Result<{ url: string }>> {
  if (!stripeKeys().secret) return { ok: false, error: "The Stripe platform key has not been added yet." };
  try {
    let connection = await getConnection();
    if (!connection) {
      const account = await stripe<StripeAccount>("POST", "/accounts", { params: { type: "standard" } });
      await saveAccount(account);
      connection = { accountId: account.id, country: account.country ?? null, chargesEnabled: false, detailsSubmitted: false };
    }
    const link = await stripe<{ url: string }>("POST", "/account_links", {
      params: {
        account: connection.accountId,
        type: "account_onboarding",
        refresh_url: `${origin}/admin/payments?stripe=refresh`,
        return_url: `${origin}/admin/payments?stripe=return`,
      },
    });
    return { ok: true, url: link.url };
  } catch (e) {
    console.error("stripe onboarding failed", e instanceof Error ? e.message : e);
    return { ok: false, error: "Stripe could not start the account setup. Check the platform key and that Connect is enabled on it." };
  }
}

/** Re-reads the account from Stripe, so the dashboard shows what Stripe says, not what we assume. */
export async function refreshConnection(): Promise<Result<object>> {
  const connection = await getConnection();
  if (!connection) return { ok: false, error: "No payment account is connected yet." };
  try {
    await saveAccount(await stripe<StripeAccount>("GET", `/accounts/${connection.accountId}`));
    return { ok: true };
  } catch (e) {
    console.error("stripe account refresh failed", e instanceof Error ? e.message : e);
    return { ok: false, error: "Stripe could not be reached to check the account." };
  }
}

type Session = {
  id: string;
  status: "open" | "complete" | "expired" | null;
  payment_status: "paid" | "unpaid" | "no_payment_required";
  amount_total: number | null;
  currency: string | null;
  payment_intent: string | null;
  url: string | null;
};

/** Opens the provider's hosted payment page for a saved order. Throws when the provider refuses. */
export async function createCheckout(order: { id: string; reference: string; totalCents: number; currency: string; email: string }, origin: string): Promise<string> {
  const connection = await getConnection();
  if (!connection?.chargesEnabled) throw new Error("No payment account can accept payments");
  const session = await stripe<Session>("POST", "/checkout/sessions", {
    account: connection.accountId,
    idempotencyKey: `order-${order.id}`,
    params: {
      mode: "payment",
      customer_email: order.email,
      client_reference_id: order.id,
      success_url: `${origin}/checkout?order=${order.reference}`,
      cancel_url: `${origin}/checkout?cancelled=${order.reference}`,
      expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
      metadata: { order_reference: order.reference },
      payment_intent_data: { metadata: { order_reference: order.reference } },
      line_items: {
        "0": {
          quantity: 1,
          price_data: { currency: order.currency.toLowerCase(), unit_amount: order.totalCents, product_data: { name: `Order ${order.reference}` } },
        },
      },
    },
  });
  if (!session.url) throw new Error("The provider returned no payment page");
  const db = await admin();
  const { error } = await db.from("payment_transactions").upsert(
    { order_id: order.id, provider: PROVIDER, provider_reference: session.id, amount_cents: order.totalCents, currency: order.currency },
    { onConflict: "provider,provider_reference", ignoreDuplicates: true },
  );
  if (error) throw new Error("The payment could not be recorded");
  return session.url;
}

/** Applies what the provider reports for a payment page. Safe to run any number of times. */
async function applySession(session: Session): Promise<PaymentStatus | null> {
  const db = await admin();
  const now = new Date().toISOString();
  const { data: tx } = await db
    .from("payment_transactions")
    .select("id, order_id, amount_cents, currency")
    .eq("provider", PROVIDER)
    .eq("provider_reference", session.id)
    .maybeSingle();
  if (!tx) return null;
  if (session.payment_status === "paid") {
    if (session.amount_total !== tx.amount_cents || (session.currency ?? "").toLowerCase() !== tx.currency.toLowerCase()) {
      console.error("payment amount mismatch for", session.id);
      return null;
    }
    await db.from("payment_transactions").update({ status: "paid", payment_intent: session.payment_intent, updated_at: now }).eq("id", tx.id).neq("status", "refunded");
    // Only the first confirmation changes the order, so a repeated notice does nothing.
    const { data: order } = await db
      .from("orders")
      .update({ payment_status: "paid", payment_provider: PROVIDER, payment_reference: session.payment_intent, amount_paid_cents: session.amount_total, paid_at: now })
      .eq("id", tx.order_id)
      .in("payment_status", ["pending", "failed", "cancelled"])
      .select("id, email")
      .maybeSingle();
    if (order) await notifyOrderEvent(order, "order_placed");
    return "paid";
  }
  if (session.status === "expired") {
    await db.from("payment_transactions").update({ status: "cancelled", updated_at: now }).eq("id", tx.id).eq("status", "pending");
    await db.from("orders").update({ payment_status: "cancelled" }).eq("id", tx.order_id).eq("payment_status", "pending");
    await db
      .from("orders")
      .update({ status: "cancelled", status_reason: UNPAID_REASON, status_updated_at: now })
      .eq("id", tx.order_id)
      .eq("status", "new")
      .eq("payment_method", "online")
      .eq("payment_status", "cancelled");
    return "cancelled";
  }
  return "pending";
}

async function latestSessionId(orderId: string): Promise<string | null> {
  const db = await admin();
  const { data } = await db
    .from("payment_transactions")
    .select("provider_reference")
    .eq("order_id", orderId)
    .eq("provider", PROVIDER)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data?.provider_reference ?? null;
}

/** Asks the provider for the truth about an order's payment and records it. */
async function syncOrder(orderId: string): Promise<{ status: PaymentStatus | null; url: string | null }> {
  const connection = await getConnection();
  const sessionId = await latestSessionId(orderId);
  if (!connection || !sessionId) return { status: null, url: null };
  const session = await stripe<Session>("GET", `/checkout/sessions/${sessionId}`, { account: connection.accountId });
  return { status: await applySession(session), url: session.status === "open" ? session.url : null };
}

/** For a repeated checkout submission: the still-open payment page, if there is one. */
export async function resumeCheckout(orderId: string): Promise<string | null> {
  try {
    return (await syncOrder(orderId)).url;
  } catch (e) {
    console.error("resume checkout failed", e instanceof Error ? e.message : e);
    return null;
  }
}

export type OrderPayment =
  | { found: false }
  | {
      found: true;
      reference: string;
      mode: string;
      paymentMethod: string;
      paymentStatus: PaymentStatus;
      items: { name: string; quantity: number; options: string[]; lineCents: number }[];
      subtotalCents: number;
      deliveryFeeCents: number;
      taxCents: number;
      totalCents: number;
    };

/**
 * What a customer may see about their own order: only with the private token their browser
 * created at checkout, so a reference number alone reveals nothing.
 */
export async function orderPayment(reference: string, token: string, action: "check" | "cancel"): Promise<OrderPayment> {
  const db = await admin();
  const columns = "id, reference, mode, items, subtotal_cents, delivery_fee_cents, tax_cents, total_cents, payment_method, payment_status";
  const read = () => db.from("orders").select(columns).eq("reference", reference).eq("client_token", token).maybeSingle();
  let { data: order } = await read();
  if (!order) return { found: false };
  if (order.payment_method === "online" && order.payment_status === "pending") {
    try {
      if (action === "cancel") {
        const connection = await getConnection();
        const sessionId = await latestSessionId(order.id);
        if (connection && sessionId) {
          try {
            await applySession(await stripe<Session>("POST", `/checkout/sessions/${sessionId}/expire`, { account: connection.accountId }));
          } catch {
            await syncOrder(order.id); // already paid or expired: record what really happened
          }
        }
      } else {
        await syncOrder(order.id);
      }
      order = (await read()).data ?? order;
    } catch (e) {
      console.error("payment check failed", e instanceof Error ? e.message : e);
    }
  }
  const items = (Array.isArray(order.items) ? order.items : []) as unknown as OrderItem[];
  return {
    found: true,
    reference: order.reference,
    mode: order.mode,
    paymentMethod: order.payment_method,
    paymentStatus: order.payment_status as PaymentStatus,
    items: items.map((i) => ({ name: i.name, quantity: i.quantity, options: i.options ?? [], lineCents: i.line_cents })),
    subtotalCents: order.subtotal_cents,
    deliveryFeeCents: order.delivery_fee_cents,
    taxCents: order.tax_cents,
    totalCents: order.total_cents,
  };
}

export type StripeEvent = { id: string; type: string; account?: string; data: { object: Record<string, unknown> } };

/** Handles a verified provider notice. Returns false when the same notice was already handled. */
export async function handleStripeEvent(event: StripeEvent): Promise<boolean> {
  const db = await admin();
  const { data: seen } = await db.from("payment_events").select("event_id").eq("provider", PROVIDER).eq("event_id", event.id).maybeSingle();
  if (seen) return false;
  const connection = await getConnection();
  const object = event.data.object;
  const id = typeof object["id"] === "string" ? object["id"] : "";
  const ours = Boolean(connection) && event.account === connection?.accountId;
  const now = new Date().toISOString();

  if (event.type === "account.updated") {
    if (connection && id === connection.accountId) await refreshConnection();
  } else if (ours && connection && event.type.startsWith("checkout.session.") && id) {
    if (event.type === "checkout.session.async_payment_failed") {
      const { data: tx } = await db.from("payment_transactions").update({ status: "failed", updated_at: now }).eq("provider", PROVIDER).eq("provider_reference", id).eq("status", "pending").select("order_id").maybeSingle();
      if (tx) await db.from("orders").update({ payment_status: "failed" }).eq("id", tx.order_id).eq("payment_status", "pending");
    } else {
      // The notice only says which payment changed; the state itself is read back from the provider.
      await applySession(await stripe<Session>("GET", `/checkout/sessions/${id}`, { account: connection.accountId }));
    }
  } else if (ours && event.type === "charge.refunded") {
    const intent = typeof object["payment_intent"] === "string" ? object["payment_intent"] : "";
    if (intent && object["refunded"] === true) {
      await db.from("payment_transactions").update({ status: "refunded", updated_at: now }).eq("provider", PROVIDER).eq("payment_intent", intent);
      await db.from("orders").update({ payment_status: "refunded" }).eq("payment_provider", PROVIDER).eq("payment_reference", intent).eq("payment_status", "paid");
    }
  }
  // Recorded after the work, so a notice that failed half-way is retried by the provider.
  const { error } = await db.from("payment_events").insert({ provider: PROVIDER, event_id: event.id, type: event.type });
  if (error && error.code !== "23505") console.error("payment event record failed", error.message);
  return true;
}

/** Staff record that a pay-on-delivery or pay-on-collection order was paid in person. */
export async function recordPaidInPerson(orderId: string): Promise<Result<object>> {
  const db = await admin();
  const { data: order } = await db.from("orders").select("total_cents").eq("id", orderId).maybeSingle();
  if (!order) return { ok: false, error: "That order no longer exists." };
  const { data, error } = await db
    .from("orders")
    .update({ payment_status: "paid", payment_provider: "in_person", amount_paid_cents: order.total_cents, paid_at: new Date().toISOString() })
    .eq("id", orderId)
    .eq("payment_method", "on_receipt")
    .eq("payment_status", "unpaid")
    .select("id")
    .maybeSingle();
  if (error) return { ok: false, error: "The payment could not be recorded. Please try again." };
  return data ? { ok: true } : { ok: false, error: "This order's payment was already updated. The list has been refreshed." };
}
