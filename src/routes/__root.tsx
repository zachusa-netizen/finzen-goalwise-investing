import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import consentDefaults from "../lib/consent-defaults.js?raw";
import { reportLovableError } from "../lib/lovable-error-reporting";
import {
  ArnStrip,
  AwarenessStrip,
  FloatingButtons,
  Footer,
  Header,
  PrintHeader,
} from "@/components/site/Chrome";
import { ConsentTags, CookieBanner, useCookieBanner } from "@/components/site/CookieBanner";
import { Toaster } from "@/components/ui/sonner";
import { supabase } from "@/integrations/supabase/client";
import { LanguageProvider } from "@/lib/i18n";
import { getSite } from "@/lib/public.functions";
import { arnLine } from "@/lib/site";

const THEME_SCRIPT = `try{if(localStorage.getItem("finzen-theme")==="dark")document.documentElement.classList.add("dark")}catch(e){}`;
const FONTS =
  "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Noto+Sans+Devanagari:wght@400;600&family=Noto+Sans+Tamil:wght@400;600&family=Poppins:wght@500;600;700&display=swap";

function NotFoundComponent() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  loader: () => getSite(),
  staleTime: 60_000,
  head: ({ loaderData }) => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Finzen | AMFI Registered Mutual Fund Distributor" },
      {
        name: "description",
        content:
          "Finzen helps you invest in mutual funds around your goals. AMFI Registered Mutual Fund Distributor.",
      },
      { name: "author", content: "Finzen" },
      { property: "og:title", content: "Finzen | AMFI Registered Mutual Fund Distributor" },
      {
        property: "og:description",
        content:
          "Finzen helps you invest in mutual funds around your goals. AMFI Registered Mutual Fund Distributor.",
      },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Finzen" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: FONTS },
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/png", href: "/favicon.png" },
    ],
    scripts: [
      { children: consentDefaults },
      { children: THEME_SCRIPT },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": ["FinancialService", "LocalBusiness"],
          name: "Finzen",
          slogan: "Lifelong financial partner",
          description: loaderData
            ? arnLine(loaderData.compliance)
            : "AMFI Registered Mutual Fund Distributor",
          areaServed: "IN",
          ...(loaderData
            ? {
                telephone: loaderData.contact.phone,
                email: loaderData.contact.email,
                address: loaderData.contact.address,
              }
            : {}),
        }),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  const banner = useCookieBanner();

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      void router.invalidate();
      if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
    });
    return () => data.subscription.unsubscribe();
  }, [router, queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <div inert={banner.modal}>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
          >
            Skip to content
          </a>
          <div className="no-print sticky top-0 z-40">
            <Header />
            <ArnStrip />
          </div>
          <PrintHeader />
          <main id="main" className="min-h-[60vh]">
            {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
            <Outlet />
          </main>
          <AwarenessStrip />
          <Footer />
          <FloatingButtons />
        </div>
        <CookieBanner state={banner} />
        <ConsentTags />
        <Toaster />
      </LanguageProvider>
    </QueryClientProvider>
  );
}
