import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { OrderFilter, SettingsInput } from "./admin.schema";
import type { ActionResult, AdminEnquiry, AdminOrder, AdminReservation, AdminSettings, NotificationEntry, OrderItem, Overview } from "./admin.types";
import { canMove, ENQUIRY_NEXT, ORDER_NEXT, RESERVATION_NEXT, type EnquiryStatus, type OrderStatus, type ReservationStatus } from "./order-status";
import { channelStatus, notifyOrderEvent, type NotifyEvent } from "./notifications.server";
import { parseHours } from "./settings";

type Db = SupabaseClient<Database>;
const STALE = "This was already updated by someone else. The list has been refreshed.";
const NOT_ALLOWED = "That change isn't allowed from the current status.";

/** Is the caller staff? An invited, email-confirmed account is promoted the first time it signs in. */
export async function resolveAccess(db: Db, userId: string): Promise<{ admin: boolean; email: string }> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data } = await supabaseAdmin.auth.admin.getUserById(userId);
  const user = data.user;
  const email = user?.email?.toLowerCase() ?? "";
  const { data: has } = await db.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (has === true) return { admin: true, email };
  if (!user || !email || !user.email_confirmed_at) return { admin: false, email };
  const { data: invite } = await supabaseAdmin.from("staff_invites").select("email").eq("email", email).maybeSingle();
  if (!invite) return { admin: false, email };
  const { error } = await supabaseAdmin.from("user_roles").upsert({ user_id: userId, role: "admin" }, { onConflict: "user_id,role" });
  if (error) {
    console.error("role grant failed", error.message);
    return { admin: false, email };
  }
  return { admin: true, email };
}

export async function fetchOverview(db: Db): Promise<Overview> {
  const [orders, recent, pending, fresh, enquiries] = await Promise.all([
    db.from("orders").select("status, created_at, total_cents").order("created_at", { ascending: false }).limit(2000),
    db.from("orders").select("id, reference, created_at, status, customer_name, total_cents, mode").order("created_at", { ascending: false }).limit(6),
    db.from("reservation_requests").select("id", { count: "exact", head: true }).eq("status", "pending"),
    db.from("enquiries").select("id", { count: "exact", head: true }).eq("status", "new"),
    db.from("enquiries").select("id, created_at, status, customer_name, kind, message").order("created_at", { ascending: false }).limit(5),
  ]);
  const failed = orders.error ?? recent.error ?? pending.error ?? fresh.error ?? enquiries.error;
  if (failed) throw new Error("Could not load the overview");
  return {
    orders: (orders.data ?? []).map((o) => ({ status: o.status as OrderStatus, createdAt: o.created_at, totalCents: o.total_cents })),
    recentOrders: (recent.data ?? []).map((o) => ({
      id: o.id,
      reference: o.reference,
      createdAt: o.created_at,
      status: o.status as OrderStatus,
      customerName: o.customer_name,
      totalCents: o.total_cents,
      mode: o.mode,
    })),
    pendingReservations: pending.count ?? 0,
    newEnquiries: fresh.count ?? 0,
    recentEnquiries: (enquiries.data ?? []).map((e) => ({
      id: e.id,
      createdAt: e.created_at,
      status: e.status as EnquiryStatus,
      customerName: e.customer_name,
      kind: e.kind,
      message: e.message.slice(0, 160),
    })),
  };
}

export async function fetchOrders(db: Db, filter: OrderFilter): Promise<AdminOrder[]> {
  let query = db.from("orders").select("*").order("created_at", { ascending: false }).limit(200);
  if (filter.status !== "all") query = query.eq("status", filter.status);
  const q = filter.q.replace(/[^A-Za-z0-9-]/g, "");
  if (q) query = query.ilike("reference", `%${q}%`);
  if (filter.from) query = query.gte("created_at", `${filter.from}T00:00:00Z`);
  if (filter.to) query = query.lte("created_at", `${filter.to}T23:59:59Z`);
  const { data, error } = await query;
  if (error) throw new Error("Could not load orders");
  const ids = (data ?? []).map((o) => o.id);
  const logs = new Map<string, NotificationEntry[]>();
  if (ids.length) {
    const { data: rows } = await db.from("notification_log").select("order_id, event, channel, audience, recipient, outcome, detail").in("order_id", ids);
    for (const r of rows ?? []) {
      const list = logs.get(r.order_id) ?? [];
      list.push({ event: r.event, channel: r.channel, audience: r.audience, recipient: r.recipient, outcome: r.outcome, detail: r.detail });
      logs.set(r.order_id, list);
    }
  }
  return (data ?? []).map((o) => ({
    id: o.id,
    reference: o.reference,
    createdAt: o.created_at,
    status: o.status as OrderStatus,
    statusReason: o.status_reason,
    mode: o.mode as "delivery" | "collection",
    customerName: o.customer_name,
    phone: o.phone,
    email: o.email,
    address: o.address,
    notes: o.notes,
    items: (Array.isArray(o.items) ? o.items : []) as unknown as OrderItem[],
    currency: o.currency,
    subtotalCents: o.subtotal_cents,
    deliveryFeeCents: o.delivery_fee_cents,
    taxCents: o.tax_cents,
    totalCents: o.total_cents,
    notifications: logs.get(o.id) ?? [],
  }));
}

const EVENT: Partial<Record<OrderStatus, NotifyEvent>> = { accepted: "order_accepted", rejected: "order_rejected", ready: "order_ready" };

export async function moveOrder(db: Db, input: { id: string; from: OrderStatus; to: OrderStatus; reason: string }): Promise<ActionResult> {
  if (!canMove(ORDER_NEXT, input.from, input.to)) return { ok: false, error: NOT_ALLOWED };
  // Matching on the previous status makes a repeated or out-of-date click a no-op.
  const { data, error } = await db
    .from("orders")
    .update({ status: input.to, status_reason: input.to === "rejected" ? input.reason : null, status_updated_at: new Date().toISOString() })
    .eq("id", input.id)
    .eq("status", input.from)
    .select("id, email")
    .maybeSingle();
  if (error) return { ok: false, error: "The order could not be updated. Please try again." };
  if (!data) return { ok: false, error: STALE };
  const event = EVENT[input.to];
  if (event) await notifyOrderEvent(data, event);
  return { ok: true };
}

export async function fetchReservations(db: Db): Promise<AdminReservation[]> {
  const { data, error } = await db.from("reservation_requests").select("*").order("requested_date", { ascending: false }).order("requested_time").limit(300);
  if (error) throw new Error("Could not load booking requests");
  return (data ?? []).map((r) => ({
    id: r.id,
    reference: r.reference,
    createdAt: r.created_at,
    status: r.status as ReservationStatus,
    date: r.requested_date,
    time: r.requested_time,
    guests: r.guests,
    seating: r.seating,
    requests: r.special_requests,
    customerName: r.customer_name,
    email: r.email,
    phone: r.phone,
  }));
}

export async function moveReservation(db: Db, input: { id: string; from: ReservationStatus; to: ReservationStatus }): Promise<ActionResult> {
  if (!canMove(RESERVATION_NEXT, input.from, input.to)) return { ok: false, error: NOT_ALLOWED };
  const { data, error } = await db
    .from("reservation_requests")
    .update({ status: input.to, status_updated_at: new Date().toISOString() })
    .eq("id", input.id)
    .eq("status", input.from)
    .select("id")
    .maybeSingle();
  if (error) return { ok: false, error: "The request could not be updated. Please try again." };
  return data ? { ok: true } : { ok: false, error: STALE };
}

export async function fetchEnquiries(db: Db): Promise<AdminEnquiry[]> {
  const { data, error } = await db.from("enquiries").select("*").order("created_at", { ascending: false }).limit(300);
  if (error) throw new Error("Could not load enquiries");
  return (data ?? []).map((e) => ({
    id: e.id,
    createdAt: e.created_at,
    status: e.status as EnquiryStatus,
    kind: e.kind,
    customerName: e.customer_name,
    email: e.email,
    phone: e.phone,
    eventDate: e.event_date,
    guests: e.guests,
    message: e.message,
  }));
}

export async function moveEnquiry(db: Db, input: { id: string; from: EnquiryStatus; to: EnquiryStatus }): Promise<ActionResult> {
  if (!canMove(ENQUIRY_NEXT, input.from, input.to)) return { ok: false, error: NOT_ALLOWED };
  const { data, error } = await db
    .from("enquiries")
    .update({ status: input.to, status_updated_at: new Date().toISOString() })
    .eq("id", input.id)
    .eq("status", input.from)
    .select("id")
    .maybeSingle();
  if (error) return { ok: false, error: "The enquiry could not be updated. Please try again." };
  return data ? { ok: true } : { ok: false, error: STALE };
}

export async function fetchSettings(db: Db): Promise<AdminSettings> {
  const { data, error } = await db.from("restaurant_settings").select("*").maybeSingle();
  if (error) throw new Error("Could not load settings");
  return {
    name: data?.name ?? "",
    contactEmail: data?.contact_email ?? "",
    contactPhone: data?.contact_phone ?? "",
    addressLines: data?.address_lines ?? [],
    hours: parseHours(data?.hours),
    deliveryInfo: data?.delivery_info ?? "",
    collectionInfo: data?.collection_info ?? "",
    notificationEmail: data?.notification_email ?? "",
    whatsappNumber: data?.whatsapp_number ?? "",
    channels: channelStatus(),
  };
}

export async function saveSettingsRow(db: Db, input: SettingsInput): Promise<ActionResult> {
  const text = (v: string) => (v ? v : null);
  const address = input.addressLines.filter(Boolean);
  const hours = input.hours.filter((h) => h.days && h.time);
  const { data, error } = await db
    .from("restaurant_settings")
    .update({
      updated_at: new Date().toISOString(),
      name: text(input.name),
      contact_email: text(input.contactEmail),
      contact_phone: text(input.contactPhone),
      address_lines: address.length ? address : null,
      hours: hours.length ? hours : null,
      delivery_info: text(input.deliveryInfo),
      collection_info: text(input.collectionInfo),
      notification_email: text(input.notificationEmail),
      whatsapp_number: text(input.whatsappNumber),
    })
    .eq("id", true)
    .select("id")
    .maybeSingle();
  if (error || !data) return { ok: false, error: "Settings could not be saved. Please try again." };
  return { ok: true };
}

/** Lets an existing administrator invite another staff email. The role is granted when that person signs in. */
export async function inviteStaffEmail(email: string, invitedBy: string): Promise<ActionResult> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin.from("staff_invites").upsert({ email, invited_by: invitedBy }, { onConflict: "email" });
  return error ? { ok: false, error: "The invitation could not be saved." } : { ok: true };
}
