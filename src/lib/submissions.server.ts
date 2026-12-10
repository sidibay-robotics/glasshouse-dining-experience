
import { findItem } from "./menu";
import {
  describeSelections,
  orderTotals,
  unitPrice,
  type BasketLine,
} from "./pricing";
import { site } from "./site";
import type {
  EnquiryInput,
  OrderInput,
  ReservationInput,
} from "./submissions.schema";

export type SaveResult =
  | { ok: true; reference: string }
  | { ok: false; error: string };

function reference(prefix: string): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  let out = "";

  for (const b of bytes) {
    out += alphabet[b % alphabet.length];
  }

  return `${prefix}-${out}`;
}

const FAILED = "We couldn't save this just now. Please try again.";

export async function saveOrder(
  input: OrderInput,
): Promise<SaveResult> {
  // Prices are always recalculated here from the menu.
  const lines: BasketLine[] = [];
  const items = [];

  for (const [i, line] of input.lines.entries()) {
    const item = findItem(line.itemId);

    if (!item) {
      return {
        ok: false,
        error: "A dish in your basket is no longer on the menu.",
      };
    }

    if (!item.available) {
      return {
        ok: false,
        error: `${item.name} is currently unavailable. Please remove it.`,
      };
    }

    const full: BasketLine = {
      lineId: String(i),
      ...line,
      selections: line.selections ?? {},
      note: line.note ?? "",
    };

    lines.push(full);

    const unit = unitPrice(item, full.selections);

    items.push({
      id: item.id,
      name: item.name,
      quantity: line.quantity,
      options: describeSelections(item, full.selections),
      note: full.note,
      unit_cents: unit,
      line_cents: unit * line.quantity,
    });
  }

  const totals = orderTotals(lines, findItem, input.mode, site);
  const ref = reference("AUR");

  const { supabaseAdmin } = await import(
    "@/integrations/supabase/client.server"
  );

  // Check whether this checkout has already been saved.
  if (input.clientToken) {
    const { data: existingOrder, error: lookupError } = await supabaseAdmin
      .from("orders")
      .select("reference")
      .eq("client_token", input.clientToken)
      .maybeSingle();

    if (lookupError) {
      console.error("order lookup failed", lookupError.message);
      return { ok: false, error: FAILED };
    }

    if (existingOrder) {
      return {
        ok: true,
        reference: existingOrder.reference,
      };
    }
  }

  const { error } = await supabaseAdmin.from("orders").insert({
    reference: ref,
    client_token: input.clientToken ?? null,
    mode: input.mode,
    customer_name: input.name,
    phone: input.phone,
    email: input.email,
    address: input.mode === "delivery" ? input.address : null,
    notes: input.notes,
    items,
    currency: site.currency.code,
    subtotal_cents: totals.subtotal,
    delivery_fee_cents: totals.deliveryFee,
    tax_cents: totals.tax,
    total_cents: totals.total,
  });

  if (error) {
    // Handle a duplicate submission that reached the database concurrently.
    if (error.code === "23505" && input.clientToken) {
      const { data: existingOrder } = await supabaseAdmin
        .from("orders")
        .select("reference")
        .eq("client_token", input.clientToken)
        .maybeSingle();

      if (existingOrder) {
        return {
          ok: true,
          reference: existingOrder.reference,
        };
      }
    }

    console.error("order insert failed", error.message);
    return { ok: false, error: FAILED };
  }

  return { ok: true, reference: ref };
}

export async function saveReservation(
  input: ReservationInput,
): Promise<SaveResult> {
  const today = new Date().toISOString().slice(0, 10);

  if (input.date < today) {
    return {
      ok: false,
      error: "Choose a date from today onwards.",
    };
  }

  const ref = reference("TBL");

  const { supabaseAdmin } = await import(
    "@/integrations/supabase/client.server"
  );

  const { error } = await supabaseAdmin
    .from("reservation_requests")
    .insert({
      reference: ref,
      requested_date: input.date,
      requested_time: input.time,
      guests: input.guests,
      seating: input.seating || "No preference",
      special_requests: input.requests,
      customer_name: input.name,
      email: input.email,
      phone: input.phone,
    });

  if (error) {
    console.error("reservation insert failed", error.message);
    return { ok: false, error: FAILED };
  }

  return { ok: true, reference: ref };
}

export async function saveEnquiry(
  input: EnquiryInput,
): Promise<SaveResult> {
  const { supabaseAdmin } = await import(
    "@/integrations/supabase/client.server"
  );

  const { error } = await supabaseAdmin.from("enquiries").insert({
    kind: input.kind,
    customer_name: input.name,
    email: input.email,
    phone: input.phone,
    event_date: input.eventDate || null,
    guests: input.guests || null,
    message: input.message,
  });

  if (error) {
    console.error("enquiry insert failed", error.message);
    return { ok: false, error: FAILED };
  }

  return { ok: true, reference: reference("ENQ") };
}
