import { z } from "zod";
import { MODES } from "./booking";
import { REVIEW_MESSAGE } from "./cas-health";

const name = z.string().trim().min(2, "Please enter your name").max(100);
const mobile = z
  .string()
  .trim()
  .regex(/^[6-9]\d{9}$/, "Enter a 10-digit Indian mobile number");
const email = z.string().trim().email("Enter a valid email").max(255);
const consent = z.literal(true, { message: "Please tick the consent box to continue" });
const trap = z.string().max(200).default("");

export const INTERESTS = [
  "SIP",
  "Goal planning",
  "Tax saving",
  "NRI",
  "Corporate",
  "Other",
] as const;
export const TICKET_TYPES = [
  "Statement request",
  "Nominee update",
  "SIP pause",
  "KYC update",
  "Other service request",
] as const;

export const leadSchema = z.object({
  kind: z.enum(["contact", "data_request"]),
  name,
  mobile: mobile.or(z.literal("")),
  email,
  city: z.string().trim().max(80).default(""),
  interest: z.string().trim().max(80).default(""),
  message: z.string().trim().max(1000).default(""),
  preferred_time: z.string().trim().max(80).default(""),
  consent,
  trap,
});

export const CONTACT_TIMES = [
  "Morning (10 am to 1 pm)",
  "Afternoon (1 pm to 5 pm)",
  "Evening (5 pm to 8 pm)",
  "Any time",
] as const;

/** A request for a portfolio review: the message may carry only the score and topic names. */
export const reviewSchema = z.object({
  kind: z.literal("contact"),
  name,
  mobile,
  email: email.or(z.literal("")),
  city: z.literal("").default(""),
  interest: z.literal("Portfolio Health Check"),
  message: z.string().regex(REVIEW_MESSAGE),
  preferred_time: z.enum(CONTACT_TIMES, "Please choose an option."),
  consent,
  trap,
});

export const bookingSchema = z.object({
  name,
  mobile,
  email,
  day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  mode: z.enum(MODES, "Please choose an option."),
  purpose: z.string().trim().max(80).default(""),
  consent,
  trap,
});

export const ticketSchema = z.object({
  name,
  mobile,
  email,
  request_type: z.enum(TICKET_TYPES, "Please choose an option."),
  details: z.string().trim().max(1000).default(""),
  consent,
  trap,
});

export const feedbackSchema = z.object({
  name,
  email,
  city: z.string().trim().max(80).default(""),
  duration: z.string().trim().max(80).default(""),
  quote: z.string().trim().min(20, "Please write at least a sentence").max(600),
  consent,
  trap,
});

export const INVEST_PRODUCTS = ["Mutual fund", "Fixed deposit", "Pre-IPO shares"] as const;

export const investSchema = z.object({
  product: z.enum(INVEST_PRODUCTS),
  name,
  mobile,
  email,
  mode: z.string().trim().max(60).default(""),
  category: z.string().trim().max(60).default(""),
  amount: z
    .string()
    .trim()
    .regex(/^\d{0,10}$/, "Enter the amount in rupees, digits only")
    .default(""),
  message: z.string().trim().max(1000).default(""),
  consent,
  trap,
});

export type InvestInput = z.infer<typeof investSchema>;
export type LeadInput = z.infer<typeof leadSchema>;
export type BookingInput = z.infer<typeof bookingSchema>;
export type TicketInput = z.infer<typeof ticketSchema>;
export type FeedbackInput = z.infer<typeof feedbackSchema>;
