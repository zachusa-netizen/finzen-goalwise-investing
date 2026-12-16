import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  bookingSchema,
  feedbackSchema,
  investSchema,
  leadSchema,
  reviewSchema,
  ticketSchema,
} from "./form-schemas";
import {
  cancelBookingByToken,
  findBooking,
  saveBooking,
  saveFeedback,
  saveInvestRequest,
  saveLead,
  saveTicket,
} from "./forms.server";

export const submitLead = createServerFn({ method: "POST" })
  .inputValidator((d) => leadSchema.parse(d))
  .handler(async ({ data }) => saveLead(data));

export const submitReview = createServerFn({ method: "POST" })
  .inputValidator((d) => reviewSchema.parse(d))
  .handler(async ({ data }) => saveLead(data));

export const submitInvest = createServerFn({ method: "POST" })
  .inputValidator((d) => investSchema.parse(d))
  .handler(async ({ data }) => saveInvestRequest(data));

export const submitBooking = createServerFn({ method: "POST" })
  .inputValidator((d) => bookingSchema.parse(d))
  .handler(async ({ data }) => saveBooking(data));

export const submitTicket = createServerFn({ method: "POST" })
  .inputValidator((d) => ticketSchema.parse(d))
  .handler(async ({ data }) => saveTicket(data));

export const submitFeedback = createServerFn({ method: "POST" })
  .inputValidator((d) => feedbackSchema.parse(d))
  .handler(async ({ data }) => saveFeedback(data));

const tokenInput = (d: unknown) => z.object({ token: z.string().uuid() }).parse(d);

export const getBooking = createServerFn({ method: "GET" })
  .inputValidator(tokenInput)
  .handler(async ({ data }) => (await findBooking(data.token)) ?? null);

export const cancelBooking = createServerFn({ method: "POST" })
  .inputValidator(tokenInput)
  .handler(async ({ data }) => cancelBookingByToken(data.token));
