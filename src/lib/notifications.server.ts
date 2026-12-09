// Order notifications. Every attempt is written to notification_log with its real outcome,
// one row per order event, channel and audience, so nothing is sent twice and nothing is
// reported as sent unless the provider accepted it.
export type NotifyEvent = "order_placed" | "order_accepted" | "order_rejected" | "order_ready";
type Channel = "email" | "whatsapp";
type Audience = "restaurant" | "customer";
type Outcome = { outcome: "sent" | "failed" | "suppressed" | "not_configured"; detail: string };

/**
 * Which channels can really send. Both are off until the owner connects them:
 * - email needs a verified sender domain (then the send is wired in deliver()).
 * - WhatsApp needs a connected WhatsApp Business account and approved message templates.
 */
export function channelStatus(): Record<Channel, { ready: boolean; missing: string }> {
  return {
    email: { ready: false, missing: "No sender email domain is set up for this project yet." },
    whatsapp: {
      ready: Boolean(process.env["WHATSAPP_API_KEY"]) && false,
      missing: "No WhatsApp Business account is connected yet, and message templates must be approved by Meta.",
    },
  };
}

async function deliver(channel: Channel, recipient: string): Promise<Outcome> {
  const status = channelStatus()[channel];
  if (!status.ready) return { outcome: "not_configured", detail: status.missing };
  if (!recipient) return { outcome: "not_configured", detail: "No recipient is set in Settings." };
  // A real send goes here once the channel is connected; until then nothing reaches this line.
  return { outcome: "failed", detail: "Sending is not wired for this channel." };
}

export async function notifyOrderEvent(order: { id: string; email: string }, event: NotifyEvent): Promise<void> {
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: settings } = await supabaseAdmin
      .from("restaurant_settings")
      .select("contact_email, notification_email, whatsapp_number")
      .maybeSingle();
    const restaurantEmail = settings?.notification_email?.trim() || settings?.contact_email?.trim() || "";
    const targets: { channel: Channel; audience: Audience; recipient: string }[] = [
      { channel: "email", audience: "customer", recipient: order.email },
    ];
    if (event === "order_placed") {
      targets.push(
        { channel: "email", audience: "restaurant", recipient: restaurantEmail },
        { channel: "whatsapp", audience: "restaurant", recipient: settings?.whatsapp_number?.trim() ?? "" },
      );
    }
    // Customer WhatsApp messages are deliberately absent: they need the customer's consent and approved templates.
    for (const t of targets) {
      const { data: existing } = await supabaseAdmin
        .from("notification_log")
        .select("outcome")
        .eq("order_id", order.id)
        .eq("event", event)
        .eq("channel", t.channel)
        .eq("audience", t.audience)
        .maybeSingle();
      if (existing?.outcome === "sent") continue;
      const result = await deliver(t.channel, t.recipient);
      const { error } = await supabaseAdmin.from("notification_log").upsert(
        { order_id: order.id, event, channel: t.channel, audience: t.audience, recipient: t.recipient, ...result },
        { onConflict: "order_id,event,channel,audience" },
      );
      if (error) console.error("notification log failed", error.message);
    }
  } catch (e) {
    // A notification problem must never undo a saved order.
    console.error("notification step failed", e instanceof Error ? e.message : e);
  }
}
