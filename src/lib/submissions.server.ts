export async function saveOrder(input: OrderInput): Promise<SaveResult> {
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
      return { ok: true, reference: existingOrder.reference };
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
    if (error.code === "23505" && input.clientToken) {
      const { data: existingOrder } = await supabaseAdmin
        .from("orders")
        .select("reference")
        .eq("client_token", input.clientToken)
        .maybeSingle();

      if (existingOrder) {
        return { ok: true, reference: existingOrder.reference };
      }
    }

    console.error("order insert failed", error.message);
    return { ok: false, error: FAILED };
  }

  return { ok: true, reference: ref };
}
