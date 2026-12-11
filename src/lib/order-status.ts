// Status rules shared by the dashboard and the server. The server enforces them; the UI only offers allowed moves.
export const ORDER_STATUSES = ["new", "accepted", "preparing", "ready", "dispatched", "completed", "rejected", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_NEXT: Record<OrderStatus, readonly OrderStatus[]> = {
  new: ["accepted", "rejected"],
  accepted: ["preparing", "cancelled"],
  preparing: ["ready", "cancelled"],
  ready: ["dispatched", "completed", "cancelled"],
  dispatched: ["completed"],
  completed: [],
  rejected: [],
  cancelled: [],
};

export const ORDER_LABEL: Record<OrderStatus, string> = {
  new: "New",
  accepted: "Accepted",
  preparing: "Preparing",
  ready: "Ready",
  dispatched: "Dispatched",
  completed: "Completed",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

export const ORDER_ACTION: Record<OrderStatus, string> = {
  new: "New",
  accepted: "Accept order",
  preparing: "Start preparing",
  ready: "Mark ready",
  dispatched: "Mark dispatched",
  completed: "Mark completed",
  rejected: "Reject",
  cancelled: "Cancel order",
};

/** Moves that end an order early must say why. */
export function needsReason(to: OrderStatus): boolean {
  return to === "rejected" || to === "cancelled";
}

export const RESERVATION_STATUSES = ["pending", "accepted", "declined"] as const;
export type ReservationStatus = (typeof RESERVATION_STATUSES)[number];
export const RESERVATION_NEXT: Record<ReservationStatus, readonly ReservationStatus[]> = {
  pending: ["accepted", "declined"],
  accepted: ["declined"],
  declined: ["accepted"],
};

export const ENQUIRY_STATUSES = ["new", "read", "handled"] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];
export const ENQUIRY_NEXT: Record<EnquiryStatus, readonly EnquiryStatus[]> = {
  new: ["read", "handled"],
  read: ["handled"],
  handled: [],
};

export function canMove<S extends string>(rules: Record<S, readonly S[]>, from: S, to: S): boolean {
  return rules[from]?.includes(to) ?? false;
}

/** Orders that still need the kitchen's attention. */
export const ACTIVE_ORDER_STATUSES: readonly OrderStatus[] = ["new", "accepted", "preparing", "ready", "dispatched"];

// Payment. "on_receipt" is cash or card handed over on delivery or collection.
export const PAYMENT_METHODS = ["online", "on_receipt"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
export const PAYMENT_STATUSES = ["unpaid", "pending", "paid", "failed", "cancelled", "refunded"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export function paymentMethodLabel(method: PaymentMethod, mode: string): string {
  if (method === "online") return "Paid online";
  return mode === "delivery" ? "Pay on delivery" : "Pay on collection";
}

export function paymentStatusLabel(method: PaymentMethod, status: PaymentStatus): string {
  if (status === "paid") return method === "online" ? "Paid online" : "Paid (recorded by staff)";
  if (status === "refunded") return "Refunded";
  if (status === "failed") return "Payment failed";
  if (status === "cancelled") return "Payment not completed";
  return method === "online" ? "Awaiting online payment" : "Awaiting payment";
}

/** Money is owed and has not been confirmed. */
export function awaitingPayment(status: PaymentStatus): boolean {
  return status === "unpaid" || status === "pending";
}
