// Status rules shared by the dashboard and the server. The server enforces them; the UI only offers allowed moves.
export const ORDER_STATUSES = ["new", "accepted", "preparing", "ready", "completed", "rejected"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_NEXT: Record<OrderStatus, readonly OrderStatus[]> = {
  new: ["accepted", "rejected"],
  accepted: ["preparing", "rejected"],
  preparing: ["ready"],
  ready: ["completed"],
  completed: [],
  rejected: [],
};

export const ORDER_LABEL: Record<OrderStatus, string> = {
  new: "New",
  accepted: "Accepted",
  preparing: "Preparing",
  ready: "Ready",
  completed: "Completed",
  rejected: "Rejected",
};

export const ORDER_ACTION: Record<OrderStatus, string> = {
  new: "New",
  accepted: "Accept order",
  preparing: "Start preparing",
  ready: "Mark ready",
  completed: "Mark completed",
  rejected: "Reject",
};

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
export const ACTIVE_ORDER_STATUSES: readonly OrderStatus[] = ["new", "accepted", "preparing", "ready"];
