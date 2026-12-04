import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useLocation,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, useMemo, type ReactNode } from "react";
import { I18nextProvider, useTranslation } from "react-i18next";
import { SpeedInsights } from "@vercel/speed-insights/react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import i18n from "../i18n";
import { SITE_CONFIG } from "@/config/site";
import "../rtl.css";
import "../mobile.css";

function NotFoundComponent() {
  const { t } = useTranslation();
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">{t("notFound.pageTitle")}</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">{t("notFound.pageSubtitle")}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{t("notFound.pageDescription")}</p>
        <div className="mt-6">
          <Link
            to="/$lang"
            params={{ lang: "en" }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {t("notFound.btnGoHome")}
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  const errorMessage =
    error instanceof Error ? error.message : typeof error === "string" ? error : "Unknown error";
  console.error(errorMessage, error);
  const router = useRouter();
  const { t } = useTranslation();
  useEffect(() => {
    reportLovableError(error instanceof Error ? error : new Error(errorMessage), {
      boundary: "tanstack_root_error_component",
    });
  }, [error, errorMessage]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          {t("notFound.errorTitle")}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("notFound.errorDescription")}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {t("notFound.btnTryAgain")}
          </button>
          <a
            href="/en"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            {t("notFound.btnGoHome")}
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "author", content: "Seif Limousine" },
      { name: "application-name", content: "Seif Limousine" },
      { property: "og:site_name", content: "Seif Limousine" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@SeifLimousine" },
    ],
    links: [
      { rel: "shortcut icon", href: `${SITE_CONFIG.baseUrl}/favicon.ico` },
      { rel: "icon", href: `${SITE_CONFIG.baseUrl}/favicon.ico`, sizes: "any" },
      {
        rel: "icon",
        type: "image/png",
        sizes: "48x48",
        href: `${SITE_CONFIG.baseUrl}/favicon-48.png`,
      },
      {
        rel: "icon",
        type: "image/png",
        sizes: "192x192",
        href: `${SITE_CONFIG.baseUrl}/favicon-192.png`,
      },
      {
        rel: "apple-touch-icon",
        sizes: "180x180",
        href: `${SITE_CONFIG.baseUrl}/apple-touch-icon.png`,
      },
      { rel: "manifest", href: "/site.webmanifest" },
      { rel: "sitemap", type: "application/xml", href: "/sitemap.xml" },
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@1,400;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Cairo:wght@400;500;600;700;800&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  const { i18n: i18nInstance } = useTranslation();
  const location = useLocation();
  const pathLangMatch = location.pathname.match(/^\/(en|ar)(\/|$)/);
  const routeLang: "en" | "ar" | null = pathLangMatch ? (pathLangMatch[1] as "en" | "ar") : null;
  const fallbackLang = (i18nInstance?.language || i18n?.language || "en").startsWith("ar")
    ? "ar"
    : "en";
  const currentLang: "en" | "ar" = routeLang || fallbackLang;
  const isRTL = currentLang === "ar";
  const canonicalHome = SITE_CONFIG.getCanonicalUrl("", currentLang);

  const activeI18n = useMemo(() => {
    if (typeof window === "undefined") {
      return i18n.cloneInstance({ lng: currentLang, initAsync: false });
    }
    if (i18n.language !== currentLang) {
      i18n.changeLanguage(currentLang);
    }
    return i18n;
  }, [currentLang]);

  useEffect(() => {
    if (i18nInstance.language !== currentLang) {
      i18nInstance.changeLanguage(currentLang);
    }
    document.documentElement.dir = isRTL ? "rtl" : "ltr";
    document.documentElement.lang = currentLang;
    document.documentElement.classList.remove("lang-en", "lang-ar");
    document.documentElement.classList.add(`lang-${currentLang}`);
  }, [currentLang, isRTL, i18nInstance]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://seif-limousine.online/#website",
        url: canonicalHome,
        inLanguage: currentLang,
        name: "Seif Limousine",
        alternateName: ["SEIF LIMOUSINE", "Seif Limousine Egypt", "Seif Limo"],
        publisher: {
          "@id": "https://seif-limousine.online/#organization",
        },
      },
      {
        "@type": "Organization",
        "@id": "https://seif-limousine.online/#organization",
        name: "Seif Limousine",
        url: "https://seif-limousine.online/en",
        logo: "https://seif-limousine.online/logo.png",
        telephone: "+201029582241",
        sameAs: ["https://www.facebook.com/profile.php?id=100063865160358"],
      },
      {
        "@type": ["LimousineService", "TaxiService", "LocalBusiness"],
        "@id": "https://seif-limousine.online/#service",
        name: "Seif Limousine",
        url: canonicalHome,
        logo: "https://seif-limousine.online/logo.png",
        telephone: "+201029582241",
        priceRange: "$$$",
        openingHoursSpecification: {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
          opens: "00:00",
          closes: "23:59",
        },
        areaServed: [
          { "@type": "Country", name: "Egypt" },
          { "@type": "City", name: "Cairo" },
          { "@type": "City", name: "Sharm El Sheikh" },
          { "@type": "City", name: "Hurghada" },
          { "@type": "City", name: "Alexandria" },
        ],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Luxury Chauffeur Services",
          itemListElement: [
            { "@type": "OfferCatalog", name: "Airport Transfers" },
            { "@type": "OfferCatalog", name: "Intercity Transfers" },
            { "@type": "OfferCatalog", name: "Hourly Private Driver Rental" },
          ],
        },
      },
    ],
  };

  return (
    <html lang={currentLang} dir={isRTL ? "rtl" : "ltr"}>
      <head>
        <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-KRMVJDGR" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
            `,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var m = window.location.pathname.match(/^\\/(en|ar)(\\/|$)/);
                  var lang = m ? m[1] : (localStorage.getItem('i18nextLng') || 'en');
                  if (lang !== 'ar' && lang !== 'en') lang = 'en';
                  document.documentElement.lang = lang;
                  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
                  document.documentElement.classList.remove('lang-en', 'lang-ar');
                  document.documentElement.classList.add('lang-' + lang);
                } catch (e) {}
              })();
            `,
          }}
        />
        <HeadContent />
      </head>
      <body>
        <I18nextProvider i18n={activeI18n}>{children}</I18nextProvider>
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
      <SpeedInsights />
    </QueryClientProvider>
  );
}
