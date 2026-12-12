import { Link } from "@tanstack/react-router";
import { Globe2, MapPin, MessageCircle } from "lucide-react";
import { Section } from "@/components/site/Bits";
import { Button } from "@/components/ui/button";
import { NRI_COUNTRIES } from "@/lib/content";
import { useT } from "@/lib/i18n";
import { waLink } from "@/lib/site";
import { useSite } from "@/lib/use-site";

/** Highlights PAN India coverage and the countries we serve for NRI investing. */
export function ReachSection() {
  const { t } = useT();
  const { contact } = useSite();
  return (
    <Section id="reach" title={t("reach.title")}>
      <div className="grid gap-5 lg:grid-cols-5">
        <div className="rounded-3xl bg-lime p-8 text-ink lg:col-span-2">
          <MapPin className="size-8" aria-hidden />
          <h3 className="mt-4 font-display text-3xl font-bold">{t("reach.india.title")}</h3>
          <p className="mt-3 text-ink/80">{t("reach.india.text")}</p>
        </div>
        <div className="rounded-3xl bg-ink p-8 text-background lg:col-span-3">
          <Globe2 className="size-8 text-lime" aria-hidden />
          <h3 className="mt-4 font-display text-3xl font-bold text-lime">{t("reach.nri.title")}</h3>
          <p className="mt-3 text-background/80">{t("reach.nri.text")}</p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {NRI_COUNTRIES.map((c) => (
              <li
                key={c}
                className="rounded-full bg-lime px-4 py-1.5 text-sm font-semibold text-ink"
              >
                {c}
              </li>
            ))}
            <li className="rounded-full border border-lime px-4 py-1.5 text-sm font-semibold text-lime">
              + {t("reach.nri.more")}
            </li>
          </ul>
          <div className="no-print mt-6 flex flex-wrap gap-3">
            <Button asChild className="rounded-full bg-lime text-ink hover:bg-lime/90">
              <a
                href={waLink(
                  contact.whatsapp,
                  "I am an NRI and would like to start investing in Indian mutual funds",
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle /> {t("reach.nri.cta")}
              </a>
            </Button>
            <Button
              asChild
              variant="outline"
              className="rounded-full border-lime bg-transparent text-lime hover:bg-lime hover:text-ink"
            >
              <Link to="/contact" search={{ topic: "NRI investment" }}>
                {t("cta.call")}
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </Section>
  );
}
