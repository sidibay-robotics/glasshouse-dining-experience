import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { onlinePaymentsAvailable, orderPayment } from "./payments.server";

const lookup = z.object({ reference: z.string().trim().regex(/^AUR-[A-Z0-9]{6}$/), token: z.string().uuid() });

// Public: whether "Pay online" can be offered at all. Returns no account details.
export const getPaymentOptions = createServerFn({ method: "GET" }).handler(async () => ({ online: await onlinePaymentsAvailable() }));

// Public, but only answers for the browser that placed the order (it holds the order's private token).
// The payment state is read back from the payment provider, never taken from the customer's return.
export const getOrderPayment = createServerFn({ method: "POST" })
  .inputValidator((d) => lookup.parse(d))
  .handler(async ({ data }) => orderPayment(data.reference, data.token, "check"));

export const cancelOrderPayment = createServerFn({ method: "POST" })
  .inputValidator((d) => lookup.parse(d))
  .handler(async ({ data }) => orderPayment(data.reference, data.token, "cancel"));
