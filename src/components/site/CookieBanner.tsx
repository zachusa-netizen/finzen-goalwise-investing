import { Link, useLocation } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  canTrack,
  needsAnswer,
  onConsentChange,
  readChoice,
  saveChoices,
  type Purpose,
} from "@/lib/consent";
import { useT } from "@/lib/i18n";
import { useSite } from "@/lib/use-site";

const PURPOSES: Purpose[] = ["analytics", "advertising"];
const POLICY_PATHS = ["/legal/privacy", "/legal/cookies"];

/** Returns whether the banner blocks the page, so the layout can make the rest inert. */
export function useCookieBanner() {
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState(false);
  useEffect(() => {
    let live = true;
    void needsAnswer(PURPOSES).then((need) => live && need && setOpen(true));
    const show = () => {
      setSettings(true);
      setOpen(true);
    };
    window.addEventListener("finzen-cookie-settings", show);
    return () => {
      live = false;
      window.removeEventListener("finzen-cookie-settings", show);
    };
  }, []);
  const { pathname } = useLocation();
  const onPolicy = POLICY_PATHS.includes(pathname);
  return {
    open,
    settings,
    setSettings,
    close: () => (setOpen(false), setSettings(false)),
    modal: open && !onPolicy,
  };
}

type BannerState = ReturnType<typeof useCookieBanner>;

export function CookieBanner({ state }: { state: BannerState }) {
  const { t } = useT();
  const { open, settings, setSettings, close, modal } = state;
  const ref = useRef<HTMLDivElement>(null);
  const [gpc, setGpc] = useState(false);
  const [sw, setSw] = useState<Record<Purpose, boolean>>({ analytics: false, advertising: false });

  useEffect(() => {
    if (!open) return;
    setGpc(
      (navigator as unknown as { globalPrivacyControl?: boolean }).globalPrivacyControl === true,
    );
    setSw({
      analytics: readChoice("analytics") === "granted",
      advertising: readChoice("advertising") === "granted",
    });
  }, [open, settings]);

  useEffect(() => {
    if (!modal) return;
    document.body.style.overflow = "hidden";
    ref.current?.querySelector<HTMLElement>("button")?.focus();
    return () => {
      document.body.style.overflow = "";
    };
  }, [modal, settings]);

  useEffect(() => {
    if (open && !modal) {
      document.body.style.paddingBottom = `${ref.current?.offsetHeight ?? 0}px`;
      return () => {
        document.body.style.paddingBottom = "";
      };
    }
    return undefined;
  }, [open, modal, settings]);

  if (!open) return null;
  const all = (choice: "granted" | "denied") => {
    saveChoices({ analytics: choice, advertising: choice });
    close();
  };
  const save = () => {
    saveChoices({
      analytics: sw.analytics ? "granted" : "denied",
      advertising: sw.advertising ? "granted" : "denied",
    });
    close();
  };

  const panel = (
    <div
      ref={ref}
      {...(modal ? { role: "dialog", "aria-modal": true } : { role: "region" })}
      aria-labelledby="cookie-title"
      className={`no-print w-full bg-card p-6 text-card-foreground shadow-soft ${modal ? "max-h-[90vh] max-w-lg overflow-y-auto rounded-3xl border border-border" : "border-t border-border"}`}
    >
      <h2 id="cookie-title" className="text-lg font-semibold">
        {t("cookie.title")}
      </h2>
      {!settings ? (
        <>
          <p className="mt-2 text-sm text-muted-foreground">
            {t("cookie.text")}{" "}
            <Link
              to="/legal/$page"
              params={{ page: "privacy" }}
              className="font-medium text-foreground underline underline-offset-2"
            >
              {t("cookie.policy")}
            </Link>
          </p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <Button variant="outline" className="rounded-full" onClick={() => all("denied")}>
              {t("cookie.reject")}
            </Button>
            <Button variant="outline" className="rounded-full" onClick={() => all("granted")}>
              {t("cookie.accept")}
            </Button>
          </div>
          <button
            type="button"
            className="mt-4 text-sm text-muted-foreground underline underline-offset-2"
            onClick={() => setSettings(true)}
          >
            {t("cookie.settings")}
          </button>
        </>
      ) : (
        <>
          {gpc && (
            <p className="mt-2 text-sm text-muted-foreground">
              Your browser's privacy signal (Global Privacy Control) applies, so these stay off.
            </p>
          )}
          <ul className="mt-4 divide-y divide-border">
            <li className="py-3">
              <p className="text-sm font-medium">Necessary</p>
              <p className="text-sm text-muted-foreground">
                Always on. We count visits without identifying you.
              </p>
            </li>
            {(
              [
                [
                  "analytics",
                  "Analytics, provided by Lovable and Google",
                  "Measures clicks and how pages are used.",
                ],
                [
                  "advertising",
                  "Advertising, provided by Meta and Google",
                  "Measures how our advertising performs.",
                ],
              ] as const
            ).map(([p, title, desc]) => (
              <li key={p} className="flex items-center justify-between gap-4 py-3">
                <label htmlFor={`cookie-${p}`} className="text-sm">
                  <span className="block font-medium">{title}</span>
                  <span className="text-muted-foreground">{desc}</span>
                </label>
                <Switch
                  id={`cookie-${p}`}
                  checked={!gpc && sw[p]}
                  disabled={gpc}
                  onCheckedChange={(v) => setSw((s) => ({ ...s, [p]: v }))}
                />
              </li>
            ))}
          </ul>
          <Button className="mt-4 w-full rounded-full" onClick={save}>
            {t("cookie.save")}
          </Button>
        </>
      )}
    </div>
  );

  return modal ? (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4">{panel}</div>
  ) : (
    <div className="fixed inset-x-0 bottom-0 z-50">{panel}</div>
  );
}

/** Loads Google Analytics and Meta Pixel only after the visitor has consented to each purpose. */
export function ConsentTags() {
  const { links } = useSite();
  useEffect(() => {
    const load = async () => {
      const w = window as unknown as {
        dataLayer: unknown[];
        fbq?: (...a: unknown[]) => void;
        _fbq?: unknown;
      };
      if (links.ga4_id && !document.getElementById("ga4-tag") && (await canTrack("analytics"))) {
        const s = document.createElement("script");
        s.id = "ga4-tag";
        s.async = true;
        s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(links.ga4_id)}`;
        document.head.appendChild(s);
        w.dataLayer = w.dataLayer || [];
        const gtag = function (..._args: unknown[]) {
          // eslint-disable-next-line prefer-rest-params -- gtag.js needs the Arguments object
          w.dataLayer.push(arguments);
        };
        gtag("js", new Date());
        gtag("config", links.ga4_id);
      }
      if (
        links.meta_pixel_id &&
        !document.getElementById("meta-pixel") &&
        (await canTrack("advertising"))
      ) {
        const queue: unknown[][] = [];
        const fbq = (...a: unknown[]) => void queue.push(a);
        Object.assign(fbq, { queue, loaded: true, version: "2.0", push: fbq });
        w.fbq = fbq;
        w._fbq = fbq;
        const s = document.createElement("script");
        s.id = "meta-pixel";
        s.async = true;
        s.src = "https://connect.facebook.net/en_US/fbevents.js";
        document.head.appendChild(s);
        fbq("init", links.meta_pixel_id);
        fbq("track", "PageView");
      }
    };
    void load();
    return onConsentChange(() => void load());
  }, [links.ga4_id, links.meta_pixel_id]);
  return null;
}
