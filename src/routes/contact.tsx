import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Card, PageHero, Section } from "@/components/site/Bits";
import { SmartForm } from "@/components/site/SmartForm";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  addDays,
  formatSlot,
  icsFor,
  isBookableDay,
  istToday,
  MODES,
  PURPOSES,
  slotsFor,
} from "@/lib/booking";
import {
  bookingSchema,
  INTERESTS,
  leadSchema,
  TICKET_TYPES,
  ticketSchema,
} from "@/lib/form-schemas";
import { submitBooking, submitLead, submitTicket } from "@/lib/forms.functions";
import { getBookedSlots } from "@/lib/public.functions";
import { useT } from "@/lib/i18n";
import { seo } from "@/lib/seo";
import { waLink } from "@/lib/site";
import { useSite } from "@/lib/use-site";

export const Route = createFileRoute("/contact")({
  validateSearch: (s: Record<string, unknown>): { topic?: string } => {
    const topic = s["topic"];
    return typeof topic === "string" && topic ? { topic: topic.slice(0, 100) } : {};
  },
  head: () => ({
    meta: seo(
      "Contact & book a call",
      "Book a free 30-minute call with Finzen or send us an enquiry.",
    ),
    links: [{ rel: "canonical", href: "/contact" }],
  }),
  component: Contact,
});

const person = [
  { name: "name", label: "Name", required: true, autoComplete: "name" },
  { name: "mobile", label: "Mobile", type: "tel", required: true },
  { name: "email", label: "Email", type: "email", required: true, autoComplete: "email" },
] as const;

function Booking() {
  const { tx } = useT();
  const { booking } = useSite();
  const today = istToday();
  const [day, setDay] = useState("");
  const [time, setTime] = useState("");
  const [booked, setBooked] = useState<{ day: string; time: string; mode: string; token: string } | null>(null);
  const fetchSlots = useServerFn(getBookedSlots);
  const send = useServerFn(submitBooking);
  const ok = day !== "" && isBookableDay(day, booking, today);
  const taken = useQuery({
    queryKey: ["slots", day],
    queryFn: () => fetchSlots({ data: { day } }),
    enabled: ok,
  });
  const download = () => {
    if (!booked) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([icsFor(booked.day, booked.time, booked.mode)], { type: "text/calendar" }),
    );
    a.download = "finzen-call.ics";
    a.click();
    URL.revokeObjectURL(a.href);
  };
  return (
    <SmartForm
      schema={bookingSchema}
      extra={{ day, time }}
      canSubmit={ok && time !== ""}
      fields={[
        ...person,
        { name: "mode", label: "Mode", type: "select", options: MODES, required: true },
        { name: "purpose", label: "Purpose", type: "select", options: PURPOSES },
      ]}
      submitLabel="Request this slot"
      onSubmit={async (data) => {
        const res = await send({ data });
        if (res.ok) setBooked({ day: data.day, time: data.time, mode: data.mode, token: res.token });
        else void taken.refetch();
        return res;
      }}
      success={
        <>
          <p className="font-semibold">
            {tx("We have received your request for this slot:")} {booked?.day},{" "}
            {booked ? formatSlot(booked.time) : ""} IST
          </p>
          <p className="mt-1">
            {tx("We will confirm it with you. Keep the link below to change or cancel this call.")}
          </p>
          {booked && (
            <Link
              to="/booking/$token"
              params={{ token: booked.token }}
              className="mt-2 inline-block font-medium underline"
            >
              {tx("Manage or cancel this booking")}
            </Link>
          )}
          <Button variant="outline" size="sm" className="mt-3 rounded-full" onClick={download}>
            {tx("Add to calendar (.ics)")}
          </Button>
        </>
      }
    >
      <div>
        <Label htmlFor="book-day" className="mb-1.5 block">
          {tx("Date (India time)")} *
        </Label>
        <input
          id="book-day"
          type="date"
          min={addDays(today, 1)}
          max={addDays(today, 60)}
          value={day}
          onChange={(e) => (setDay(e.target.value), setTime(""))}
          className="h-11 rounded-xl border border-input bg-background px-3 text-sm"
        />
        {day && !ok && (
          <p className="mt-1 text-sm text-destructive">
            {tx("We are closed on that day. Please choose another date.")}
          </p>
        )}
      </div>
      {ok && (
        <fieldset>
          <legend className="mb-2 text-sm font-medium">{tx("30-minute slots (IST)")}</legend>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {slotsFor(booking).map((s) => {
              const busy = taken.data?.includes(s) ?? false;
              return (
                <button
                  key={s}
                  type="button"
                  disabled={busy || taken.isLoading}
                  aria-pressed={time === s}
                  onClick={() => setTime(s)}
                  className={`rounded-xl border px-2 py-2 text-sm tabular-nums disabled:cursor-not-allowed disabled:opacity-40 ${time === s ? "border-ink bg-lime font-semibold text-ink" : "border-border bg-background"}`}
                >
                  {formatSlot(s)}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}
    </SmartForm>
  );
}

function Contact() {
  const { tx } = useT();
  const { contact } = useSite();
  const { topic } = Route.useSearch();
  const sendLead = useServerFn(submitLead);
  const sendTicket = useServerFn(submitTicket);
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Talk to Finzen"
        intro="Book a free 30-minute call, send an enquiry, or get help with an existing investment."
      />
      <Section>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <Card>
            <Tabs defaultValue={topic ? "enquiry" : "book"}>
              <TabsList className="mb-6 h-auto flex-wrap justify-start gap-1 rounded-2xl">
                <TabsTrigger value="book" className="rounded-xl">
                  {tx("Book a call")}
                </TabsTrigger>
                <TabsTrigger value="enquiry" className="rounded-xl">
                  {tx("Send an enquiry")}
                </TabsTrigger>
                <TabsTrigger value="service" className="rounded-xl">
                  {tx("Existing client? Get service help")}
                </TabsTrigger>
                <TabsTrigger value="data" className="rounded-xl">
                  {tx("My data")}
                </TabsTrigger>
              </TabsList>
              <TabsContent value="book">
                <Booking />
              </TabsContent>
              <TabsContent value="enquiry">
                <SmartForm
                  schema={leadSchema}
                  extra={{ kind: "contact" }}
                  fields={[
                    ...person,
                    { name: "city", label: "City" },
                    { name: "interest", label: "Interest", type: "select", options: INTERESTS },
                    { name: "preferred_time", label: "Preferred time to reach you" },
                    {
                      name: "message",
                      label: "Message",
                      type: "textarea",
                      initial: topic ? `I would like to discuss: ${topic}` : "",
                    },
                  ]}
                  submitLabel="Send enquiry"
                  onSubmit={(data) => sendLead({ data })}
                  success="Thank you. We have received your enquiry and will get in touch."
                />
              </TabsContent>
              <TabsContent value="service">
                <SmartForm
                  schema={ticketSchema}
                  fields={[
                    ...person,
                    {
                      name: "request_type",
                      label: "What do you need?",
                      type: "select",
                      options: TICKET_TYPES,
                      required: true,
                    },
                    {
                      name: "details",
                      label: "Details (do not include PAN, bank details or passwords)",
                      type: "textarea",
                    },
                  ]}
                  submitLabel="Create service request"
                  onSubmit={(data) => sendTicket({ data })}
                  success="Your service request has been created. We will contact you about the next steps."
                />
              </TabsContent>
              <TabsContent value="data">
                <p className="mb-4 text-sm text-muted-foreground">
                  {tx("Under the DPDP Act 2023 you can ask us to give you, correct or delete the personal data we hold about you.")}
                </p>
                <SmartForm
                  schema={leadSchema}
                  extra={{ kind: "data_request", mobile: "" }}
                  fields={[
                    { name: "name", label: "Name", required: true },
                    {
                      name: "email",
                      label: "Email you used with us",
                      type: "email",
                      required: true,
                    },
                    {
                      name: "message",
                      label: "What would you like us to do? (access, correct or delete)",
                      type: "textarea",
                    },
                  ]}
                  consentLabel="I confirm this request is about my own personal data and agree to be contacted to verify it."
                  submitLabel="Send data request"
                  onSubmit={(data) => sendLead({ data })}
                  success="We have received your request and will contact you to verify it."
                />
              </TabsContent>
            </Tabs>
          </Card>
          <aside className="space-y-4">
            <Card>
              <h2 className="text-lg font-semibold">{tx("Reach us directly")}</h2>
              <address className="mt-3 space-y-2 text-sm not-italic text-muted-foreground">
                <p>{contact.address}</p>
                <p>
                  <a className="underline" href={`tel:${contact.phone.replace(/\s/g, "")}`}>
                    {contact.phone}
                  </a>
                </p>
                <p>
                  <a
                    className="underline"
                    href={waLink(contact.whatsapp)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    WhatsApp
                  </a>
                </p>
                {contact.whatsapp_channel && (
                  <p>
                    <a
                      className="underline"
                      href={contact.whatsapp_channel}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {tx("Follow our WhatsApp Channel")}
                    </a>
                  </p>
                )}
                <p>
                  <a className="underline" href={`mailto:${contact.email}`}>
                    {contact.email}
                  </a>
                </p>
                <p>{contact.hours}</p>
              </address>
            </Card>
            <p className="rounded-2xl bg-gold p-4 text-sm font-medium text-gold-foreground">
              {tx("Never share OTP, PIN or passwords. Finzen never asks for these. We do not collect PAN, Aadhaar or bank details on this website.")}
            </p>
          </aside>
        </div>
      </Section>
    </>
  );
}
