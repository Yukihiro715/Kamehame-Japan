import { serializeJsonLd } from "@/lib/seo";
import type { Metadata } from "next";
import { SITE_ORIGIN } from "@/lib/catalog";
import { headers } from "next/headers";
import { isLang } from "@/lib/i18n";
import { GTM_ID } from "@/lib/analytics";
import { consentDefaultScript } from "@/lib/consent";
import { RouteChangeEvent } from "@/components/site/route-change-event";
import { CurrencyProvider } from "@/components/site/currency-context";
import { socialMeta, SITE_NAME } from "@/lib/seo";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  ...socialMeta({
    lang: "en",
    title: "KAMEHAME JAPAN | Curated experiences in Japan",
    description:
      "Private cultural experiences in Tokyo and Kyoto, led by Japanese masters with an interpreter guide by your side.",
    path: "/",
  }),
  // SVG for modern browsers, .ico for older ones and crawlers that ask for
  // /favicon.ico, PNG for iOS home screens (no SVG there) and Android.
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: { url: "/apple-touch-icon.png", sizes: "180x180" },
  },
  manifest: "/site.webmanifest",
};

/** A deploy replaces every hashed asset. A page opened before the deploy then fails
 *  to load a chunk it needs ("Failed to fetch dynamically imported module"), React
 *  unmounts the tree and the visitor sees a blank page (owner, 2026-10-24). Vite raises
 *  vite:preloadError for that; an unhandled import rejection is the fallback. Reload
 *  once, so the fresh HTML and its assets match; never loop. */
const chunkReloadScript = `
(function(){var k='kh-chunk-reload',t=Date.now();function again(){try{var p=+sessionStorage.getItem(k)||0;if(t-p<60000)return;sessionStorage.setItem(k,String(t))}catch(e){}location.reload()}
addEventListener('vite:preloadError',function(e){if(e&&e.preventDefault)e.preventDefault();again()});
addEventListener('unhandledrejection',function(e){var m=String(e&&e.reason&&(e.reason.message||e.reason));if(/dynamically imported module|Importing a module script failed|Loading chunk|Loading CSS chunk/i.test(m))again()});
addEventListener('error',function(e){var el=e&&e.target;if(el&&el.tagName==='SCRIPT'&&el.src&&el.src.indexOf('/assets/')>-1)again()},true)})();`;

/** The container and the tags it loads (GA4, Ads, the Meta pixel) weigh more than the
 *  site's own code, so they start once the page has loaded, or at the first tap, key
 *  or scroll of the page (not of a carousel inside it, which scrolls by itself on
 *  load), and no later than six seconds in. `gtm.start` and every dataLayer event
 *  pushed before then are kept in the queue and sent when the container starts. The
 *  pages a payment or a request lands on start it at once, as before, so a visitor who
 *  closes the tab straight away is still counted. See docs/ANALYTICS.md. */
const gtmSnippet = `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var done=0;function g(){if(done)return;done=1;var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);}
if(/\\/(thanks|booked)(\\/|$)/.test(w.location.pathname))return g();
['pointerdown','keydown','touchstart'].forEach(function(e){w.addEventListener(e,g,{once:true,passive:true,capture:true})});
w.addEventListener('scroll',g,{once:true,passive:true});
if(d.readyState==='complete')setTimeout(g,1500);else w.addEventListener('load',function(){setTimeout(g,1500)});
setTimeout(g,6000);
})(window,document,'script','dataLayer','${GTM_ID}');`;

// Who runs the site, in a form search engines and reputation services can
// read: the brand, the company behind it, its corporate number and address.
// The same details appear on the legal-notice page.
const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_ORIGIN}/#organization`,
  name: SITE_NAME,
  legalName: "Prosent Inc. (株式会社プロセント)",
  url: `${SITE_ORIGIN}/`,
  description: "Online booking of hands-on experiences in Japan for visitors from overseas: cultural experiences, cooking classes, craft workshops and golf, each hosted by a local expert.",
  logo: `${SITE_ORIGIN}/icon-512.png`,
  email: "hello@kamehame-japan.com",
  taxID: "7010001232139",
  // The operating company was established in January 2023 (owner, 2027-01-02).
  foundingDate: "2023-01",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Kachidoki 1-3-1, 43F",
    addressLocality: "Chuo-ku",
    addressRegion: "Tokyo",
    postalCode: "104-0054",
    addressCountry: "JP",
  },
  areaServed: "JP",
  // The operating company and the official profiles; add a profile only with its canonical address.
  sameAs: ["https://prosent.co.jp/", "https://www.instagram.com/kamehame.japan/", "https://www.facebook.com/kamehame.japan/"],
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // The document language follows the locale segment of the URL (/ja/, /fr/…).
  // The root layout does not receive that segment's params, so the Worker
  // passes it as a request header (worker/index.ts); pages outside a locale
  // (the root page, the partner page, 404) stay English.
  const requestHeaders = await headers();
  const portal = requestHeaders.has("x-kh-portal-area");
  const fromHeader = requestHeaders.get("x-kh-lang") ?? "";
  const lang = isLang(fromHeader) ? fromHeader : "en";
  return (
    <html lang={lang}>
      <head>
        {/* Consent Mode v2 defaults. This has to run before the container,
            or tags would load with storage already allowed. */}
        {!portal && <script dangerouslySetInnerHTML={{ __html: consentDefaultScript }} />}
        {/* After a deploy, a stale page that cannot load a chunk reloads itself once */}
        <script dangerouslySetInnerHTML={{ __html: chunkReloadScript }} />
        {/* Google Tag Manager — GA4, Ads conversions and Search Console
            verification are all configured inside the container. */}
        {!portal && <script dangerouslySetInnerHTML={{ __html: gtmSnippet }} />}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd({ "@context": "https://schema.org", "@graph": [organizationJsonLd, { "@type": "WebSite", "@id": `${SITE_ORIGIN}/#website`, url: `${SITE_ORIGIN}/`, name: SITE_NAME, publisher: { "@id": `${SITE_ORIGIN}/#organization` } }] }) }} />
      </head>
      <body>
        {!portal && <RouteChangeEvent />}
        {!portal && <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0" width="0" style={{ display: "none", visibility: "hidden" }}
            title="Google Tag Manager"
          />
        </noscript>}
        {portal ? children : <CurrencyProvider>{children}</CurrencyProvider>}
      </body>
    </html>
  );
}
