import { z } from "zod";

const text = (max: number) => z.string().trim().max(max);

export const orderSchema = z
  .object({
    mode: z.enum(["delivery", "collection"]),
    name: text(100).min(2, "Enter your name"),
    phone: text(30).min(7, "Enter a phone number"),
    email: z.string().trim().email("Enter a valid email").max(200),
    address: text(300),
    notes: text(500),
    clientToken: z.string().uuid().optional(),
    lines: z
      .array(
        z.object({
          itemId: text(60),
          quantity: z.number().int().min(1).max(50),
          selections: z.record(z.string().max(40), z.array(z.string().max(40)).max(12)).default({}),
          note: text(300).default(""),
        }),
      )
      .min(1, "Your basket is empty")
      .max(60),
  })
  .refine((v) => v.mode === "collection" || v.address.length >= 6, {
    message: "Enter a delivery address",
    path: ["address"],
  });
export type OrderInput = z.infer<typeof orderSchema>;

export const reservationSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date"),
  time: text(5).regex(/^\d{2}:\d{2}$/, "Choose a time"),
  guests: z.number().int().min(1).max(40),
  seating: text(60),
  requests: text(500),
  name: text(100).min(2, "Enter your name"),
  email: z.string().trim().email("Enter a valid email").max(200),
  phone: text(30).min(7, "Enter a phone number"),
});
export type ReservationInput = z.infer<typeof reservationSchema>;

export const enquirySchema = z.object({
  kind: z.enum(["catering", "private-event", "general"]),
  name: text(100).min(2, "Enter your name"),
  email: z.string().trim().email("Enter a valid email").max(200),
  phone: text(30),
  eventDate: z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/),
  guests: z.number().int().min(0).max(2000),
  message: text(1500).min(10, "Tell us a little more"),
});
export type EnquiryInput = z.infer<typeof enquirySchema>;
