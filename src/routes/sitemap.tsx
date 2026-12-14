import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero, Section } from "@/components/site/Bits";
import { CALCULATORS } from "@/lib/calculators";
import { LEGAL } from "@/lib/legal";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/sitemap")({
  head: () => ({
    meta: seo("Sitemap", "Every page on the Finzen website in one place."),
    links: [{ rel: "canonical", href: "/sitemap" }],
  }),
  component: SitemapPage,
});

const MAIN = [
  ["/", "Home"],
  ["/about", "About"],
  ["/services", "Services"],
  ["/calculators", "Calculators"],
  ["/learn", "Learn"],
  ["/testimonials", "Testimonials"],
  ["/contact", "Contact & booking"],
  ["/invest", "Invest online"],
  ["/portfolio-score", "Portfolio health score"],
  ["/auth", "Investor login"],
  ["/grievance", "Grievance redressal"],
] as const;

function SitemapPage() {
  const cls = "text-sm underline-offset-4 hover:underline";
  return (
    <>
      <PageHero eyebrow="Sitemap" title="Find your way around" />
      <Section>
        <div className="grid gap-10 md:grid-cols-3">
          <nav aria-label="Main pages">
            <h2 className="font-semibold">Main pages</h2>
            <ul className="mt-3 space-y-2">
              {MAIN.map(([to, label]) => (
                <li key={to}>
                  <Link to={to} className={cls}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Calculators">
            <h2 className="font-semibold">Calculators</h2>
            <ul className="mt-3 space-y-2">
              {CALCULATORS.map((c) => (
                <li key={c.slug}>
                  <Link to="/calculators/$slug" params={{ slug: c.slug }} className={cls}>
                    {c.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Legal and policies">
            <h2 className="font-semibold">Legal and policies</h2>
            <ul className="mt-3 space-y-2">
              {Object.entries(LEGAL).map(([slug, d]) => (
                <li key={slug}>
                  <Link to="/legal/$page" params={{ page: slug }} className={cls}>
                    {d.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </Section>
    </>
  );
}
