import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Card, Note, PageHero, Section } from "@/components/site/Bits";
import { SmartForm } from "@/components/site/SmartForm";
import { feedbackSchema } from "@/lib/form-schemas";
import { submitFeedback } from "@/lib/forms.functions";
import { useT } from "@/lib/i18n";
import { listTestimonials } from "@/lib/public.functions";
import { seo } from "@/lib/seo";
import { useSite } from "@/lib/use-site";

export const Route = createFileRoute("/testimonials")({
  loader: () => listTestimonials(),
  head: () => ({
    meta: seo("Testimonials", "What clients say about Finzen's service."),
    links: [{ rel: "canonical", href: "/testimonials" }],
  }),
  component: Page,
});

function Page() {
  const items = Route.useLoaderData();
  const { compliance, contact } = useSite();
  const { tx } = useT();
  const send = useServerFn(submitFeedback);
  return (
    <>
      <PageHero eyebrow="Testimonials" title="What clients say about our service" />
      <Section>
        {items.length === 0 ? (
          <p className="text-muted-foreground">
            {tx("Client feedback appears here once it has been shared with consent and approved.")}
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {items.map((x) => (
              <Card key={x.id}>
                <blockquote className="leading-relaxed">“{x.quote}”</blockquote>
                <p className="mt-4 text-sm font-medium">
                  {x.name}
                  {x.city ? `, ${x.city}` : ""}
                </p>
                {x.duration && (
                  <p className="text-sm text-muted-foreground">
                    {tx("Client for")} {x.duration}
                  </p>
                )}
              </Card>
            ))}
          </div>
        )}
        {contact.google_reviews_url && (
          <a
            href={contact.google_reviews_url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-block underline"
          >
            {tx("Read our Google reviews")}
          </a>
        )}
        <div className="mt-8">
          <Note>
            {tx("Testimonials reflect individual client experiences with Finzen's service and may not be representative of all clients. They do not refer to, and are not an indication of, investment performance or returns of any scheme.")}{" "}
            {compliance.compensation_note}{" "}
            {tx("Mutual Fund investments are subject to market risks, read all scheme related documents carefully.")}
          </Note>
        </div>
      </Section>
      <Section
        title="Submit your feedback"
        intro="Tell us about your experience of our service. Please do not mention returns or scheme names."
        className="bg-muted"
      >
        <Card className="max-w-2xl">
          <SmartForm
            schema={feedbackSchema}
            fields={[
              { name: "name", label: "First name and initial", required: true, autoComplete: "name" },
              { name: "email", label: "Email", type: "email", required: true, autoComplete: "email" },
              { name: "city", label: "City" },
              { name: "duration", label: "Client for how long?" },
              { name: "quote", label: "Your feedback", type: "textarea", required: true },
            ]}
            consentLabel="I consent to Finzen publishing this feedback with my first name, initial and city on its website after review."
            submitLabel="Send feedback"
            onSubmit={(data) => send({ data })}
            success="Thank you. Your feedback has been received and will be reviewed before it is published."
          />
        </Card>
      </Section>
    </>
  );
}
