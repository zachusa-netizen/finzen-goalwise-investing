import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Info, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";
import { waLink } from "@/lib/site";
import { useSite } from "@/lib/use-site";

export function PageHero({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  children?: ReactNode;
}) {
  const { tx } = useT();
  return (
    <section className="border-b border-border bg-lime-soft">
      <div className="container-page py-12 md:py-16">
        {eyebrow && (
          <p className="mb-3 inline-block rounded-full bg-ink px-3 py-1 text-xs font-semibold uppercase tracking-wider text-lime">
            {tx(eyebrow)}
          </p>
        )}
        <h1 className="max-w-3xl text-3xl font-bold md:text-5xl">{tx(title)}</h1>
        {intro && (
          <p className="mt-4 max-w-2xl text-base text-muted-foreground md:text-lg">{tx(intro)}</p>
        )}
        {children}
      </div>
    </section>
  );
}

export function Section({
  title,
  intro,
  children,
  className = "",
  id,
}: {
  title?: string;
  intro?: string;
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  const { tx } = useT();
  return (
    <section id={id} className={`py-14 md:py-20 ${className}`}>
      <div className="container-page">
        {title && <h2 className="max-w-3xl text-2xl font-bold md:text-4xl">{tx(title)}</h2>}
        {intro && <p className="mt-3 max-w-2xl text-muted-foreground">{tx(intro)}</p>}
        <div className={title ? "mt-8" : ""}>{children}</div>
      </div>
    </section>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-3xl border border-border bg-card p-6 text-card-foreground shadow-soft ${className}`}
    >
      {children}
    </div>
  );
}

export function Note({ children }: { children: ReactNode }) {
  const { tx } = useT();
  return (
    <p className="flex gap-2 rounded-2xl border border-border bg-muted p-4 text-sm text-muted-foreground">
      <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>{typeof children === "string" ? tx(children) : children}</span>
    </p>
  );
}

/** Counts up from 0 when scrolled into view, easing out so the number settles on its final value. */
export function Counter({
  value,
  prefix = "",
  suffix = "",
  duration = 2200,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
}) {
  // Server render and no-JS show the final value; the browser then counts up once visible.
  const [shown, setShown] = useState(value);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || value <= 0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(value);
      return;
    }
    setShown(0);
    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const p = Math.min(1, (now - start) / duration);
          // easeOutExpo: climbs quickly, then slows and settles on the final number
          const eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
          setShown(p === 1 ? value : Math.floor(value * eased));
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value, duration]);
  const final = `${prefix}${value.toLocaleString("en-IN")}${suffix}`;
  return (
    <span ref={ref} className="tabular-nums" aria-label={value > 0 ? final : undefined}>
      <span aria-hidden={value > 0 ? true : undefined}>
        {value > 0 ? `${prefix}${shown.toLocaleString("en-IN")}${suffix}` : `${prefix}[X]${suffix}`}
      </span>
    </span>
  );
}

export function CtaBand() {
  const { t, tx } = useT();
  const { contact } = useSite();
  return (
    <section className="py-14">
      <div className="container-page">
        <div className="flex flex-col items-start justify-between gap-6 rounded-[2rem] bg-ink p-8 text-lime md:flex-row md:items-center md:p-12">
          <div>
            <h2 className="text-2xl font-bold md:text-3xl">{t("sec.cta")}</h2>
            <p className="mt-2 max-w-xl text-sm text-lime/80">
              {tx("30 minutes by video, phone or at our office. No charge, no obligation.")}
            </p>
          </div>
          <div className="no-print flex flex-wrap gap-3">
            <Button asChild size="lg" className="rounded-full bg-lime text-ink hover:bg-lime/90">
              <Link to="/contact">{t("cta.call")}</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="rounded-full border-lime bg-transparent text-lime hover:bg-lime hover:text-ink"
            >
              <a href={waLink(contact.whatsapp)} target="_blank" rel="noopener noreferrer">
                <MessageCircle /> {t("float.whatsapp")}
              </a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Prose({ sections }: { sections: { h: string; p: string[] }[] }) {
  return (
    <div className="max-w-3xl space-y-8">
      {sections.map((s) => (
        <section key={s.h}>
          <h2 className="text-xl font-semibold">{s.h}</h2>
          {s.p.map((p, i) => (
            <p key={i} className="mt-3 leading-relaxed text-muted-foreground">
              {p}
            </p>
          ))}
        </section>
      ))}
    </div>
  );
}
