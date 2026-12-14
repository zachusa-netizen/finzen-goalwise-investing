import { notifyOwner } from "@lovable.dev/email-js";
import { isBookableDay, slotsFor } from "./booking";
import type {
  BookingInput,
  FeedbackInput,
  InvestInput,
  LeadInput,
  TicketInput,
} from "./form-schemas";
import { loadSite } from "./public.server";

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

async function notify(subject: string, text: string, replyTo: string, key: string) {
  await notifyOwner(
    { subject, text, replyTo },
    { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: key },
  );
}

export type FormResult = { ok: true } | { ok: false; error: string };

export async function saveLead(d: LeadInput): Promise<FormResult> {
  const id = crypto.randomUUID();
  const db = await admin();
  const { error } = await db.from("leads").insert({
    id,
    kind: d.kind,
    name: d.name,
    mobile: d.mobile,
    email: d.email,
    city: d.city,
    interest: d.interest,
    message: d.message,
    preferred_time: d.preferred_time,
    consent: true,
  });
  if (error) return { ok: false, error: "We could not save your request. Please try again." };
  if (d.trap) return { ok: true };
  const subject =
    d.kind === "data_request"
      ? "New personal data request (Finzen website)"
      : "New enquiry (Finzen website)";
  await notify(
    subject,
    `Name: ${d.name}\nMobile: ${d.mobile}\nEmail: ${d.email}\nCity: ${d.city}\nInterest: ${d.interest}\nPreferred time: ${d.preferred_time}\n\n${d.message}`,
    d.email,
    `lead-${id}`,
  );
  return { ok: true };
}

/** An investment request or product enquiry; no order is placed and no money is handled here. */
export async function saveInvestRequest(d: InvestInput): Promise<FormResult> {
  const id = crypto.randomUUID();
  const db = await admin();
  const interest = [d.product, d.mode, d.category].filter(Boolean).join(" / ");
  const message = [d.amount ? `Amount: Rs. ${d.amount}` : "", d.message].filter(Boolean).join("\n");
  const { error } = await db.from("leads").insert({
    id,
    kind: "invest",
    name: d.name,
    mobile: d.mobile,
    email: d.email,
    interest,
    message,
    consent: true,
  });
  if (error) return { ok: false, error: "We could not save your request. Please try again." };
  if (d.trap) return { ok: true };
  await notify(
    `New ${d.product.toLowerCase()} request (Finzen website)`,
    `Name: ${d.name}\nMobile: ${d.mobile}\nEmail: ${d.email}\nRequest: ${interest}\n${message}`,
    d.email,
    `invest-${id}`,
  );
  return { ok: true };
}

export async function saveBooking(
  d: BookingInput,
): Promise<{ ok: true; token: string } | { ok: false; error: string }> {
  const site = await loadSite();
  if (!isBookableDay(d.day, site.booking) || !slotsFor(site.booking).includes(d.time)) {
    return { ok: false, error: "That time is not available. Please pick another slot." };
  }
  const id = crypto.randomUUID();
  const db = await admin();
  const { data, error } = await db
    .from("bookings")
    .insert({
      id,
      name: d.name,
      mobile: d.mobile,
      email: d.email,
      slot_date: d.day,
      slot_time: d.time,
      mode: d.mode,
      purpose: d.purpose,
      consent: true,
    })
    .select("manage_token")
    .single();
  if (error || !data) {
    return {
      ok: false,
      error:
        error?.code === "23505"
          ? "That slot was just taken. Please pick another one."
          : "We could not save your booking. Please try again.",
    };
  }
  if (!d.trap) {
    await notify(
      "New call booking (Finzen website)",
      `Name: ${d.name}\nMobile: ${d.mobile}\nEmail: ${d.email}\nWhen: ${d.day} at ${d.time} IST\nMode: ${d.mode}\nPurpose: ${d.purpose}`,
      d.email,
      `booking-${id}`,
    );
  }
  return { ok: true, token: data.manage_token };
}

export async function saveTicket(d: TicketInput): Promise<FormResult> {
  const id = crypto.randomUUID();
  const db = await admin();
  const { error } = await db.from("support_tickets").insert({
    id,
    name: d.name,
    mobile: d.mobile,
    email: d.email,
    request_type: d.request_type,
    details: d.details,
    consent: true,
  });
  if (error) return { ok: false, error: "We could not save your request. Please try again." };
  if (d.trap) return { ok: true };
  await notify(
    "New service request (Finzen website)",
    `Name: ${d.name}\nMobile: ${d.mobile}\nEmail: ${d.email}\nRequest: ${d.request_type}\n\n${d.details}`,
    d.email,
    `ticket-${id}`,
  );
  return { ok: true };
}

export async function saveFeedback(d: FeedbackInput): Promise<FormResult> {
  const id = crypto.randomUUID();
  const db = await admin();
  const { error } = await db.from("testimonials").insert({
    id,
    name: d.name,
    email: d.email,
    city: d.city,
    duration: d.duration,
    quote: d.quote,
    consent_received: true,
    date_of_consent: new Date().toISOString().slice(0, 10),
    approved: false,
  });
  if (error) return { ok: false, error: "We could not save your feedback. Please try again." };
  if (d.trap) return { ok: true };
  await notify(
    "New client feedback awaiting approval (Finzen website)",
    `From: ${d.name}, ${d.city}\n\n${d.quote}`,
    d.email,
    `feedback-${id}`,
  );
  return { ok: true };
}

export async function findBooking(token: string) {
  const db = await admin();
  const { data } = await db
    .from("bookings")
    .select("name,slot_date,slot_time,mode,status")
    .eq("manage_token", token)
    .maybeSingle();
  return data;
}

export async function cancelBookingByToken(token: string): Promise<FormResult> {
  const db = await admin();
  const { data, error } = await db
    .from("bookings")
    .update({ status: "Cancelled" })
    .eq("manage_token", token)
    .select("id,name,slot_date,slot_time,email")
    .maybeSingle();
  if (error || !data) return { ok: false, error: "We could not find that booking." };
  await notify(
    "Call booking cancelled (Finzen website)",
    `${data.name} cancelled the call on ${data.slot_date} at ${data.slot_time} IST.`,
    data.email,
    `booking-cancel-${data.id}`,
  );
  return { ok: true };
}
