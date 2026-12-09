import type { EnquiryStatus, OrderStatus, ReservationStatus } from "./order-status";

export type OrderItem = { id: string; name: string; quantity: number; options: string[]; note: string; unit_cents: number; line_cents: number };

export type NotificationEntry = { event: string; channel: string; audience: string; recipient: string; outcome: string; detail: string };

export type AdminOrder = {
  id: string;
  reference: string;
  createdAt: string;
  status: OrderStatus;
  statusReason: string | null;
  mode: "delivery" | "collection";
  customerName: string;
  phone: string;
  email: string;
  address: string | null;
  notes: string;
  items: OrderItem[];
  currency: string;
  subtotalCents: number;
  deliveryFeeCents: number;
  taxCents: number;
  totalCents: number;
  notifications: NotificationEntry[];
};

export type AdminReservation = {
  id: string;
  reference: string;
  createdAt: string;
  status: ReservationStatus;
  date: string;
  time: string;
  guests: number;
  seating: string;
  requests: string;
  customerName: string;
  email: string;
  phone: string;
};

export type AdminEnquiry = {
  id: string;
  createdAt: string;
  status: EnquiryStatus;
  kind: string;
  customerName: string;
  email: string;
  phone: string;
  eventDate: string | null;
  guests: number | null;
  message: string;
};

export type Overview = {
  orders: { status: OrderStatus; createdAt: string; totalCents: number }[];
  recentOrders: { id: string; reference: string; createdAt: string; status: OrderStatus; customerName: string; totalCents: number; mode: string }[];
  pendingReservations: number;
  newEnquiries: number;
  recentEnquiries: { id: string; createdAt: string; status: EnquiryStatus; customerName: string; kind: string; message: string }[];
};

export type AdminSettings = {
  name: string;
  contactEmail: string;
  contactPhone: string;
  addressLines: string[];
  hours: { days: string; time: string }[];
  deliveryInfo: string;
  collectionInfo: string;
  notificationEmail: string;
  whatsappNumber: string;
  channels: { email: { ready: boolean; missing: string }; whatsapp: { ready: boolean; missing: string } };
};

export type StaffMember = { email: string; active: boolean; self: boolean };
export type ActionResult = { ok: true } | { ok: false; error: string };
