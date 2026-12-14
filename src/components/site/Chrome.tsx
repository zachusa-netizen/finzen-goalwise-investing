import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu, MessageCircle, Moon, Phone, ShieldCheck, Sun, UserRound } from "lucide-react";
const LOGO_SRC = "/brand/finzen-logo.jpg";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useSessionUser } from "@/hooks/use-session-user";
import { LANGS, useT, type TKey } from "@/lib/i18n";
import { AMFI_ARN_LOOKUP, fullDisclaimer, waLink } from "@/lib/site";
import { useSite } from "@/lib/use-site";

const NAV = [
  { to: "/", k: "nav.home" },
  { to: "/about", k: "nav.about" },
  { to: "/services", k: "nav.services" },
  { to: "/calculators", k: "nav.calculators" },
  { to: "/learn", k: "nav.learn" },
  { to: "/testimonials", k: "nav.testimonials" },
  { to: "/contact", k: "nav.contact" },
] as const satisfies readonly { to: string; k: TKey }[];

export function Logo({ className = "h-9" }: { className?: string }) {
  return (
    <img
      src={LOGO_SRC}
      alt="Finzen, lifelong financial partner"
      width={160}
      height={90}
      className={`${className} w-auto mix-blend-multiply dark:mix-blend-screen dark:invert`}
    />
  );
}

function LangSwitch() {
  const { lang, setLang } = useT();
  return (
    <div
      role="group"
      aria-label="Language"
      className="flex rounded-full border border-border bg-card p-0.5"
    >
      {LANGS.map((l) => (
        <button
          key={l.code}
          type="button"
          lang={l.code}
          aria-pressed={lang === l.code}
          aria-label={l.name}
          onClick={() => setLang(l.code)}
          className={`min-w-9 rounded-full px-2 py-1 text-xs font-semibold transition-colors ${lang === l.code ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}

function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);
  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("finzen-theme", next ? "dark" : "light");
    } catch {
      /* storage unavailable */
    }
  };
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      className="rounded-full"
    >
      {dark ? <Sun /> : <Moon />}
    </Button>
  );
}

export function Header() {
  const { t } = useT();
  const [open, setOpen] = useState(false);
  const { data: user } = useSessionUser();
  const account = user
    ? ({ to: "/portal", label: t("nav.portal") } as const)
    : ({ to: "/auth", label: t("nav.login") } as const);
  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-lime backdrop-blur dark:bg-background">
      <div className="container-page flex h-16 items-center justify-between gap-3">
        <Link to="/" aria-label="Finzen home" className="shrink-0">
          <Logo className="h-12" />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 xl:flex">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: n.to === "/" }}
              className="rounded-full px-3 py-2 text-sm font-medium text-ink/75 transition-colors hover:text-ink data-[status=active]:bg-ink data-[status=active]:text-lime dark:text-muted-foreground dark:hover:text-foreground dark:data-[status=active]:bg-lime dark:data-[status=active]:text-ink"
            >
              {t(n.k)}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1.5">
          <LangSwitch />
          <ThemeToggle />
          <Button asChild variant="ghost" size="icon" className="rounded-full">
            <Link to={account.to} aria-label={account.label} title={account.label}>
              <UserRound />
            </Link>
          </Button>
          <Button asChild className="hidden rounded-full sm:inline-flex">
            <Link to="/contact">{t("cta.call")}</Link>
          </Button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="rounded-full xl:hidden"
                aria-label={t("nav.menu")}
              >
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetTitle className="px-4 pt-4">{t("nav.menu")}</SheetTitle>
              <nav aria-label="Mobile" className="flex flex-col gap-1 p-4">
                {NAV.map((n) => (
                  <Link
                    key={n.to}
                    to={n.to}
                    onClick={() => setOpen(false)}
                    className="rounded-xl px-3 py-3 text-base font-medium hover:bg-secondary"
                  >
                    {t(n.k)}
                  </Link>
                ))}
                <Link
                  to="/invest"
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-3 py-3 text-base font-medium hover:bg-secondary"
                >
                  {t("nav.invest")}
                </Link>
                <Link
                  to="/portfolio-score"
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-3 py-3 text-base font-medium hover:bg-secondary"
                >
                  {t("nav.score")}
                </Link>
                <Link
                  to={account.to}
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-3 py-3 text-base font-medium hover:bg-secondary"
                >
                  {account.label}
                </Link>
                <Button asChild className="mt-3 rounded-full">
                  <Link to="/contact" onClick={() => setOpen(false)}>
                    {t("cta.call")}
                  </Link>
                </Button>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

export function ArnStrip() {
  const { t } = useT();
  const { compliance: c } = useSite();
  return (
    <div className="bg-ink text-lime" data-arn-strip>
      <p className="container-page flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 py-1.5 text-center text-[11px] leading-snug sm:text-xs">
        <ShieldCheck className="size-3.5 shrink-0" aria-hidden />
        <span>
          Finzen | {t("arn.registered")} ({c.arn}){c.sif ? ` ${t("arn.sif")}` : ""} | EUIN: {c.euin}{" "}
          | {t("arn.valid")} {c.valid_till}
        </span>
        <a
          href={AMFI_ARN_LOOKUP}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold underline underline-offset-2"
        >
          {t("arn.verify")}
        </a>
      </p>
    </div>
  );
}

export function AwarenessStrip() {
  const { t } = useT();
  return (
    <aside aria-label={t("aware.title")} className="border-y border-border bg-lime-soft">
      <p className="container-page py-3 text-center text-sm">
        <strong className="font-semibold">{t("aware.title")}: </strong>
        {t("aware.text")}
      </p>
    </aside>
  );
}

export function FloatingButtons() {
  const { t } = useT();
  const { contact } = useSite();
  return (
    <div className="no-print fixed bottom-4 right-4 z-30 flex flex-col gap-2">
      <a
        href={`tel:${contact.phone.replace(/\s/g, "")}`}
        aria-label={t("float.call")}
        className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-soft transition-transform hover:scale-105"
      >
        <Phone className="size-5" />
      </a>
      <a
        href={waLink(contact.whatsapp)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t("float.whatsapp")}
        className="flex size-12 items-center justify-center rounded-full bg-lime text-ink shadow-soft ring-1 ring-ink/10 transition-transform hover:scale-105"
      >
        <MessageCircle className="size-5" />
      </a>
    </div>
  );
}

export function Footer() {
  const { t, lang } = useT();
  const { contact, compliance } = useSite();
  const socials = (["instagram", "linkedin", "youtube", "facebook"] as const).filter(
    (k) => contact[k],
  );
  const linkCls = "text-sm text-background/80 underline-offset-4 hover:text-lime hover:underline";
  return (
    <footer
      className="bg-foreground text-background dark:bg-card dark:text-foreground"
      data-site-footer
    >
      <div className="container-page grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="inline-block rounded-2xl bg-lime px-4 py-3">
            <img
              src={LOGO_SRC}
              alt="Finzen"
              width={140}
              height={79}
              loading="lazy"
              className="h-14 w-auto mix-blend-multiply"
            />
          </div>
          <p className="mt-4 text-sm text-background/80 dark:text-muted-foreground">
            {compliance.holder}
            <br />
            {t("arn.registered")} ({compliance.arn})<br />
            EUIN: {compliance.euin}
          </p>
          {socials.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-3">
              {socials.map((k) => (
                <li key={k}>
                  <a
                    href={contact[k]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${linkCls} capitalize dark:text-muted-foreground`}
                  >
                    {k}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <h2 className="text-base font-semibold text-lime">{t("foot.reach")}</h2>
          <address className="mt-4 space-y-2 text-sm not-italic text-background/80 dark:text-muted-foreground">
            <p>{contact.address}</p>
            <p>
              <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="hover:text-lime">
                {contact.phone}
              </a>
            </p>
            <p>
              <a
                href={waLink(contact.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-lime"
              >
                WhatsApp: {contact.phone}
              </a>
            </p>
            <p>
              <a href={`mailto:${contact.email}`} className="hover:text-lime">
                {contact.email}
              </a>
            </p>
            <p>{contact.hours}</p>
            {contact.whatsapp_channel && (
              <p>
                <a
                  href={contact.whatsapp_channel}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-lime underline underline-offset-4"
                >
                  {t("foot.channel")}
                </a>
              </p>
            )}
          </address>
        </div>
        <nav aria-label={t("foot.quick")}>
          <h2 className="text-base font-semibold text-lime">{t("foot.quick")}</h2>
          <ul className="mt-4 space-y-2 [&_a]:dark:text-muted-foreground">
            <li>
              <Link to="/about" className={linkCls}>
                {t("nav.about")}
              </Link>
            </li>
            <li>
              <Link to="/services" className={linkCls}>
                {t("nav.services")}
              </Link>
            </li>
            <li>
              <Link to="/calculators" className={linkCls}>
                {t("nav.calculators")}
              </Link>
            </li>
            <li>
              <Link to="/learn" className={linkCls}>
                {t("nav.learn")}
              </Link>
            </li>
            <li>
              <Link to="/invest" className={linkCls}>
                {t("nav.invest")}
              </Link>
            </li>
            <li>
              <Link to="/portfolio-score" className={linkCls}>
                {t("nav.score")}
              </Link>
            </li>
            <li>
              <Link to="/auth" className={linkCls}>
                {t("nav.login")}
              </Link>
            </li>
            <li>
              <Link to="/contact" className={linkCls}>
                {t("nav.contact")}
              </Link>
            </li>
          </ul>
        </nav>
        <nav aria-label={t("foot.legal")}>
          <h2 className="text-base font-semibold text-lime">{t("foot.legal")}</h2>
          <ul className="mt-4 space-y-2 [&_a]:dark:text-muted-foreground">
            <li>
              <Link to="/legal/$page" params={{ page: "privacy" }} className={linkCls}>
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link to="/legal/$page" params={{ page: "terms" }} className={linkCls}>
                Terms of Use
              </Link>
            </li>
            <li>
              <Link to="/legal/$page" params={{ page: "disclaimer" }} className={linkCls}>
                Disclaimer
              </Link>
            </li>
            <li>
              <Link
                to="/legal/$page"
                params={{ page: "commission-disclosure" }}
                className={linkCls}
              >
                Commission Disclosure
              </Link>
            </li>
            <li>
              <Link to="/grievance" className={linkCls}>
                Grievance Redressal
              </Link>
            </li>
            <li>
              <Link to="/legal/$page" params={{ page: "cookies" }} className={linkCls}>
                Cookie Policy
              </Link>
            </li>
            <li>
              <Link to="/legal/$page" params={{ page: "investor-charter" }} className={linkCls}>
                Investor Charter
              </Link>
            </li>
            <li>
              <Link to="/legal/$page" params={{ page: "accessibility" }} className={linkCls}>
                Accessibility
              </Link>
            </li>
            <li>
              <Link to="/sitemap" className={linkCls}>
                Sitemap
              </Link>
            </li>
            <li>
              <button
                type="button"
                className={`${linkCls} dark:text-muted-foreground`}
                onClick={() => window.dispatchEvent(new Event("finzen-cookie-settings"))}
              >
                {t("foot.cookies")}
              </button>
            </li>
          </ul>
        </nav>
      </div>
      <div className="container-page pb-8">
        <iframe
          title="Finzen office on Google Maps"
          src={`https://www.google.com/maps?q=${encodeURIComponent(contact.map_query)}&output=embed`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="h-44 w-full rounded-2xl border-0 grayscale"
        />
      </div>
      <div className="border-t border-background/15 dark:border-border">
        <div
          className="container-page space-y-3 py-8 text-xs leading-relaxed text-background/75 dark:text-muted-foreground"
          data-disclaimer
        >
          {lang !== "en" && <p className="font-medium">{t("risk.line")}</p>}
          <p lang="en">{fullDisclaimer(compliance.arn)}</p>
          <p>
            © {new Date().getFullYear()} Finzen. EUIN: {compliance.euin}.
          </p>
        </div>
      </div>
    </footer>
  );
}

/** Shown only when printing or saving as PDF: the site header is hidden then, so identify the distributor. */
export function PrintHeader() {
  const { compliance, contact } = useSite();
  return (
    <div className="print-only mb-4 items-center gap-4 border-b border-black pb-3">
      <img src={LOGO_SRC} alt="Finzen" width={140} height={79} className="h-14 w-auto" />
      <p className="text-xs leading-snug">
        <strong>{compliance.holder}</strong>
        <br />
        AMFI Registered Mutual Fund Distributor ({compliance.arn}) | EUIN: {compliance.euin}
        <br />
        {contact.phone} | {contact.email}
      </p>
    </div>
  );
}
