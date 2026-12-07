import { createServerFn } from "@tanstack/react-start";
import { enquirySchema, orderSchema, reservationSchema } from "./submissions.schema";
import { saveEnquiry, saveOrder, saveReservation } from "./submissions.server";

// Public forms: anyone may send, nobody may read. Input is validated and prices are recomputed on the server.
export const submitOrder = createServerFn({ method: "POST" })
  .inputValidator((d) => orderSchema.parse(d))
  .handler(async ({ data }) => saveOrder(data));

export const submitReservation = createServerFn({ method: "POST" })
  .inputValidator((d) => reservationSchema.parse(d))
  .handler(async ({ data }) => saveReservation(data));

export const submitEnquiry = createServerFn({ method: "POST" })
  .inputValidator((d) => enquirySchema.parse(d))
  .handler(async ({ data }) => saveEnquiry(data));
