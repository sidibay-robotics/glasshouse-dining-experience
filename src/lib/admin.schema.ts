import { z } from "zod";
import { ENQUIRY_STATUSES, ORDER_STATUSES, RESERVATION_STATUSES } from "./order-status";

const day = z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/);

export const orderFilterSchema = z.object({
  status: z.enum(["all", ...ORDER_STATUSES]).default("all"),
  q: z.string().trim().max(40).default(""),
  from: day.default(""),
  to: day.default(""),
});
export type OrderFilter = z.infer<typeof orderFilterSchema>;

export const orderStatusSchema = z
  .object({
    id: z.string().uuid(),
    from: z.enum(ORDER_STATUSES),
    to: z.enum(ORDER_STATUSES),
    reason: z.string().trim().max(300).default(""),
  })
  .refine((v) => v.to !== "rejected" || v.reason.length >= 3, { message: "Give a reason for rejecting", path: ["reason"] });

export const reservationStatusSchema = z.object({
  id: z.string().uuid(),
  from: z.enum(RESERVATION_STATUSES),
  to: z.enum(RESERVATION_STATUSES),
});

export const enquiryStatusSchema = z.object({
  id: z.string().uuid(),
  from: z.enum(ENQUIRY_STATUSES),
  to: z.enum(ENQUIRY_STATUSES),
});

const optionalEmail = z.union([z.literal(""), z.string().trim().email("Enter a valid email").max(200)]);

export const settingsSchema = z.object({
  name: z.string().trim().max(60),
  contactEmail: optionalEmail,
  contactPhone: z.string().trim().max(40),
  addressLines: z.array(z.string().trim().max(120)).max(6),
  hours: z.array(z.object({ days: z.string().trim().max(60), time: z.string().trim().max(60) })).max(14),
  deliveryInfo: z.string().trim().max(400),
  collectionInfo: z.string().trim().max(400),
  notificationEmail: optionalEmail,
  whatsappNumber: z.union([z.literal(""), z.string().trim().regex(/^\+?[0-9 ()-]{7,24}$/, "Enter a phone number with country code")]),
});
export type SettingsInput = z.infer<typeof settingsSchema>;

export const staffEmailSchema = z.object({ email: z.string().trim().toLowerCase().email("Enter a valid email").max(200) });
