import { createFileRoute } from "@tanstack/react-router";
import { handleStripeEvent, type StripeEvent } from "@/lib/payments.server";
import { stripeKeys, verifyStripeSignature } from "@/lib/payments/stripe.server";

// Stripe calls this address when a payment changes. Nothing is processed unless the signature
// proves the notice really came from Stripe, and the reply never contains customer data.
export const Route = createFileRoute("/api/public/payments/stripe")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { webhook } = stripeKeys();
        if (!webhook) return new Response("Payments are not configured", { status: 503 });
        const body = await request.text();
        const valid = await verifyStripeSignature(body, request.headers.get("stripe-signature") ?? "", webhook, Math.floor(Date.now() / 1000));
        if (!valid) return new Response("Invalid signature", { status: 401 });
        let event: StripeEvent;
        try {
          const parsed = JSON.parse(body) as Partial<StripeEvent>;
          if (typeof parsed.id !== "string" || typeof parsed.type !== "string" || !parsed.data || typeof parsed.data.object !== "object") {
            return new Response("Unrecognised event", { status: 400 });
          }
          event = parsed as StripeEvent;
        } catch {
          return new Response("Unrecognised event", { status: 400 });
        }
        try {
          await handleStripeEvent(event);
          return new Response("ok");
        } catch (e) {
          console.error("stripe webhook failed", e instanceof Error ? e.message : e);
          return new Response("Try again", { status: 500 });
        }
      },
    },
  },
});
