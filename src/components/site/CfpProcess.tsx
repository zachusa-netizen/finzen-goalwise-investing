import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Note, Section } from "@/components/site/Bits";
import { Button } from "@/components/ui/button";
import { CFP_STEPS } from "@/lib/content";
import { useT } from "@/lib/i18n";

/** Our USP: a 7-step, CFP-style planning process (English, Tamil, Hindi). */
export function CfpProcess({ withCta = true }: { withCta?: boolean }) {
  const { t, lang } = useT();
  return (
    <Section id="process" title={t("cfp.title")} intro={t("cfp.intro")}>
      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CFP_STEPS.map((s, i) => {
          const last = i === CFP_STEPS.length - 1;
          const [title, text] = lang === "en" ? [s.title, s.text] : s[lang];
          return (
            <li
              key={s.title}
              className={`relative rounded-3xl border p-6 transition-all hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${last ? "border-ink bg-ink text-background" : "border-border bg-card hover:border-ink"}`}
            >
              <span
                className="flex size-10 items-center justify-center rounded-full border-2 border-ink bg-lime font-display text-lg font-bold text-ink"
                aria-hidden
              >
                {i + 1}
              </span>
              <h3 className="mt-4 text-lg font-semibold">
                <span className="sr-only">
                  {t("cfp.step")} {i + 1}:{" "}
                </span>
                {title}
              </h3>
              <p
                className={`mt-2 text-sm ${last ? "text-background/80" : "text-muted-foreground"}`}
              >
                {text}
              </p>
            </li>
          );
        })}
        <li className="flex flex-col justify-center rounded-3xl bg-lime p-6 text-ink">
          <p className="font-display text-xl font-bold leading-snug">{t("cfp.tag")}</p>
          {withCta && (
            <Button asChild className="mt-4 w-fit rounded-full">
              <Link to="/contact">
                {t("cfp.cta")} <ArrowRight />
              </Link>
            </Button>
          )}
        </li>
      </ol>
      <div className="mt-6 max-w-3xl">
        <Note>{t("cfp.note")}</Note>
      </div>
    </Section>
  );
}
