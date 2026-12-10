import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { requireAdmin } from "./admin-middleware";
import { enquiryStatusSchema, orderFilterSchema, orderStatusSchema, reservationStatusSchema, settingsSchema, staffEmailSchema } from "./admin.schema";
import {
  fetchEnquiries,
  fetchOrders,
  fetchOverview,
  fetchReservations,
  fetchSettings,
  inviteStaffEmail,
  moveEnquiry,
  moveOrder,
  moveReservation,
  resolveAccess,
  saveSettingsRow,
} from "./admin.server";

// Signed-in only: tells the dashboard whether this account is staff. Returns no restaurant data.
export const getAdminAccess = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => resolveAccess(context.supabase, context.userId));

// Everything below requires the admin role, checked on the server by requireAdmin and again by the database rules.
export const getOverview = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async ({ context }) => fetchOverview(context.supabase));

export const listOrders = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((d) => orderFilterSchema.parse(d))
  .handler(async ({ data, context }) => fetchOrders(context.supabase, data));

export const setOrderStatus = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((d) => orderStatusSchema.parse(d))
  .handler(async ({ data, context }) => moveOrder(context.supabase, data));

export const listReservations = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async ({ context }) => fetchReservations(context.supabase));

export const setReservationStatus = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((d) => reservationStatusSchema.parse(d))
  .handler(async ({ data, context }) => moveReservation(context.supabase, data));

export const listEnquiries = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async ({ context }) => fetchEnquiries(context.supabase));

export const setEnquiryStatus = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((d) => enquiryStatusSchema.parse(d))
  .handler(async ({ data, context }) => moveEnquiry(context.supabase, data));

export const getSettings = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async ({ context }) => fetchSettings(context.supabase));

export const saveSettings = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((d) => settingsSchema.parse(d))
  .handler(async ({ data, context }) => saveSettingsRow(context.supabase, data));

export const inviteStaff = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((d) => staffEmailSchema.parse(d))
  .handler(async ({ data, context }) => inviteStaffEmail(data.email, context.userId));
