import { recordAiVisit, recordView, syncMetrics } from "../lib/portal/listing-metrics";
import { publicPageOf } from "../lib/public-pages";
import { buildLlmsTxt } from "../lib/llms-txt";
import { runOutreach, type OutreachEnv } from "../lib/portal/creator-sync";
import { recordBrochureClick, PDF } from "../lib/supplier-brochure";
import { koreanIndexablePath } from "../lib/korean-indexing";
import { type CreatorOfficeService, office, translateOffers, creatorOffice, notifyListings, notifyCreators, deliverCreatorMail } from "../lib/portal/creator-bridge";
/** Cloudflare Worker entry point for the vinext-starter template. */
import { handleImageOptimization, DEFAULT_DEVICE_SIZES, DEFAULT_IMAGE_SIZES } from "vinext/server/image-optimization";
import { syncLedger } from "../lib/business/ledger-sync";
import type { AdsEnv } from "../lib/business/ad-sources";
import handler from "vinext/server/app-router-entry";
import { publishCheckoutReady, type ReadyStateKv } from "../lib/experience-checkout";
import { golfpaqVisible, refreshGolfpaqSnapshot } from "../lib/golfpaq";
import { translatePendingGolfpaq } from "../lib/golfpaq-translate";
import { loadCourseNames } from "../lib/golf-courses-db";
import { normaliseCourseName } from "../lib/golf-course-images";
import { d1Db, isD1Like } from "../lib/referral/db";
import { handleReferralArrival, REFERRAL_PATH } from "../lib/referral/links";
import { autoAcknowledge } from "../lib/portal/settlement";
import { expireQuotes } from "../lib/portal/cases";
import { isSiteGolfReviewPage, isSiteGolfReviewPhoto, SITE_GOLF_REVIEW_HEADER, serveSiteGolfReviewPhoto } from "../lib/site-reviewed-golf";

interface Env extends AdsEnv, OutreachEnv {
  CREATOR_OFFICE?: CreatorOfficeService;
  SLACK_WEBHOOK_URL?: string;
  ASSETS: { fetch(request: Request): Promise<Response> };
  /** D1 (the commission ledger, lib/referral). Absent until the deploy workflow has created the database. */
  DB?: unknown;
  /** "staging" on the verification Worker: every page behind Basic auth, noindex everywhere. */
  KH_ENV?: string;
  /** "user:password" for the staging gate (a Worker secret on the staging Worker only). */
  STAGING_BASIC_AUTH?: string;
  /** Checkout readiness published by the cron (vite.config.ts kv_namespaces); absent until the namespace exists. */
  READY_STATE?: ReadyStateKv;
  /** Workers AI: English for the shared-bus tour details (lib/golfpaq-translate.ts). */
  AI?: { run(model: string, input: Record<string, unknown>): Promise<unknown> };
  GOLFPAQ_LIVE?: string;
  /** R2: guest photos and videos from the review form (lib/review-media.ts). */
  MEDIA?: unknown;
  IMAGES: {
    input(stream: ReadableStream): {
      transform(options: Record<string, unknown>): {
        output(options: { format: string; quality: number }): Promise<{ response(): Response }>;
      };
    };
  };
}

interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
  passThroughOnException(): void;
}

// Image security config. SVG sources with .svg extension auto-skip the
// optimization endpoint on the client side (served directly, no proxy).
// To route SVGs through the optimizer (with security headers), set
// dangerouslyAllowSVG: true in next.config.js and uncomment below:
// const imageConfig: ImageConfig = { dangerouslyAllowSVG: true };

// Baseline security headers. next.config headers() only applies to the dev
// server under vinext, so production responses get them here. Values a
// response already carries (the image optimizer sets its own CSP) are kept.
const SECURITY_HEADERS: Record<string, string> = {
  "strict-transport-security": "max-age=31536000; includeSubDomains",
  "x-content-type-options": "nosniff",
  "x-frame-options": "SAMEORIGIN",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "camera=(), microphone=(), geolocation=()",
  "content-security-policy": "frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'",
};

function withSecurityHeaders(res: Response): Response {
  const out = new Response(res.body, res);
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    if (!out.headers.has(name)) out.headers.set(name, value);
  }
  return out;
}

// Served from the Worker so it never hits the app router's trailing-slash
// redirect. Expires must stay within a year of the deploy date (RFC 9116).
/** Built once per isolate: the catalog and the golf switch are fixed for a deployment. */
let llmsTxt: string | undefined;
const SECURITY_TXT = [
  "Contact: mailto:hello@kamehame-japan.com",
  "Expires: 2027-10-01T00:00:00.000Z",
  "Preferred-Languages: en, ja",
  "Canonical: https://kamehame-japan.com/.well-known/security.txt",
  "",
].join("\n");

// Confirmation pages reached from a Stripe payment link or the enquiry form.
// They already carry a noindex meta tag; the header covers non-HTML readers.
const PRIVATE_PAGE = /^\/(en|es|ja|fr|zh-tw|ko)\/(booked|thanks)\/?$/;

const HTML_END = "</body></html>";

/** Staging: nothing is served without the shared Basic credentials, except the
 *  provider webhooks, which authenticate with their own signatures. */
async function stagingGate(request: Request, env: Env, url: URL): Promise<Response | null> {
  if (env.KH_ENV !== "staging" || url.pathname.startsWith("/api/webhooks/")) return null;
  // Read-only, explicitly public preview of the new golf page and its JS/CSS assets.
  // All other pages stay behind staging authentication; customer submissions stay disabled.
  if (/^\/(en|ja|es|fr|zh-tw|ko)\/(golf-bus|golf-tours)\/?$/.test(url.pathname) || url.pathname === "/api/golfpaq/enquiry" || url.pathname.startsWith("/assets/") || url.pathname.startsWith("/images/") || url.pathname.startsWith("/fonts/") || url.pathname === "/favicon.ico") return null;
  const raw = env.STAGING_BASIC_AUTH?.trim();
  const challenge = (status: number, text: string) => new Response(text, { status, headers: { "www-authenticate": 'Basic realm="KAMEHAME staging"', "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex, nofollow" } });
  if (!raw) return challenge(503, "staging locked: STAGING_BASIC_AUTH is not set");
  // "user:password", or just a password for the user "kame".
  const expected = raw.includes(":") ? raw : `kame:${raw}`;
  const given = request.headers.get("authorization") ?? "";
  let ok = false;
  if (given.startsWith("Basic ")) {
    try {
      const enc = new TextEncoder();
      const [a, b] = await Promise.all([crypto.subtle.digest("SHA-256", enc.encode(atob(given.slice(6)))), crypto.subtle.digest("SHA-256", enc.encode(expected))]);
      const x = new Uint8Array(a), y = new Uint8Array(b);
      let diff = 0;
      for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
      ok = diff === 0;
    } catch { ok = false; }
  }
  return ok ? null : challenge(401, "staging: sign in");
}

/** A hotel's QR code or link: record the arrival, set the referral session
 *  cookie and send the visitor to the page the link points at (lib/referral/links). */
async function referralArrival(request: Request, env: Env, url: URL): Promise<Response> {
  const token = url.pathname.match(REFERRAL_PATH)![1];
  const headers = new Headers({ "cache-control": "no-store", "x-robots-tag": "noindex, nofollow" });
  let location = "/en/";
  if (isD1Like(env.DB)) {
    try {
      const r = await handleReferralArrival(d1Db(env.DB), { token, userAgent: request.headers.get("user-agent"), test: url.searchParams.get("kh_test") === "1", secure: url.protocol === "https:", cookie: request.headers.get("cookie") });
      location = r.redirect;
      if (r.setCookie) headers.append("set-cookie", r.setCookie);
      if (r.visitorCookie) headers.append("set-cookie", r.visitorCookie);
    } catch (err) {
      console.error("referral: arrival not recorded", err instanceof Error ? err.message : err);
    }
  }
  headers.set("location", new URL(location, url.origin).toString());
  return new Response(null, { status: 302, headers });
}

/**
 * vinext streams the RSC payload as inline <script> tags after React has
 * already closed the document, so the HTML it serves ends with scripts
 * outside </html>. Site scanners read that as an injected script and label
 * the page as malware (Sucuri's "html_anomaly" verdict). Move the closing
 * tags to the real end of the stream so the document is well-formed.
 */
function closeDocumentLast(res: Response): Response {
  const type = res.headers.get("content-type") ?? "";
  if (!res.body || !/^text\/html\b/i.test(type) || res.headers.has("content-encoding")) return res;

  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let pending = "";
  let moved = false;
  const transform = new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      const text = decoder.decode(chunk, { stream: true });
      if (moved) {
        if (text) controller.enqueue(encoder.encode(text));
        return;
      }
      pending += text;
      const at = pending.indexOf(HTML_END);
      if (at >= 0) {
        moved = true;
        controller.enqueue(encoder.encode(pending.slice(0, at) + pending.slice(at + HTML_END.length)));
        pending = "";
        return;
      }
      // Keep enough text back to catch a marker split across two chunks.
      const keep = HTML_END.length - 1;
      if (pending.length > keep) {
        controller.enqueue(encoder.encode(pending.slice(0, pending.length - keep)));
        pending = pending.slice(-keep);
      }
    },
    flush(controller) {
      pending += decoder.decode();
      if (pending) controller.enqueue(encoder.encode(pending));
      if (moved) controller.enqueue(encoder.encode(HTML_END));
    },
  });

  const out = new Response(res.body.pipeThrough(transform), res);
  out.headers.delete("content-length");
  return out;
}

const worker = {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // Plain-http requests reach the Worker as-is unless the zone forces HTTPS;
    // send them to the https URL so search engines see one version of each page.
    if (url.protocol === "http:" && !/^(localhost|127\.\d+\.\d+\.\d+|\[::1\]|0\.0\.0\.0)$/.test(url.hostname)) {
      url.protocol = "https:";
      return withSecurityHeaders(new Response(null, { status: 301, headers: { location: url.toString() } }));
    }

    const gate = await stagingGate(request, env, url);
    if (gate) return withSecurityHeaders(gate);


    const guide = /^\/business\/guide\/([a-f0-9-]{36})\/?$/.exec(url.pathname);
    if (guide && (request.method === "GET" || request.method === "HEAD")) {
      const event = new Request(request.url, {method:request.method,headers:request.headers});
      ctx.waitUntil(recordBrochureClick(event, env, guide[1]).catch(() => console.error("Guide click log failed")));
      return new Response(null, {status:302,headers:{location:PDF,"cache-control":"private, no-store",
        "referrer-policy":"no-referrer","x-robots-tag":"noindex, nofollow"}});
    }
    // Keep API requests and cookies on the browser's origin. Only move document
    // requests. The original path remains valid for client routing and RSC.
    if (env.KH_ENV !== "staging" && (request.method === "GET" || request.method === "HEAD")) {
      const partners = "partners.kamehame-japan.com";
      const consoleHost = "console.kamehame-japan.com";
      const isPortal = url.hostname === partners || url.hostname === consoleHost;
      const onMain = ["kamehame-japan.com","www.kamehame-japan.com"].includes(url.hostname);
      const match = /^\/(ops|partner|hotel)(\/.*)?$/.exec(url.pathname);
      if (match && (onMain || isPortal)) {
        const ops = match[1] === "ops";
        const host = ops ? consoleHost : partners;
        if (url.hostname !== host || match[1] === "hotel") {
          url.hostname = host;
          url.pathname = !match[2] || match[2] === "/" ? "/" : (ops ? "/ops" : "/partner") + match[2];
          return withSecurityHeaders(new Response(null, {status:308,headers:{
            location:url.href,"cache-control":"no-store","x-robots-tag":"noindex, nofollow"
          }}));
        }
      } else if (isPortal && url.pathname === "/") {
        url.pathname = url.hostname === partners ? "/partner/" : "/ops/";
        request = new Request(url.href, request);
      } else if (isPortal && /^\/(en|es|ja|fr|zh-tw|ko|business|partners-lp|partners)(\/|$)/.test(url.pathname)) {
        url.hostname = "kamehame-japan.com";
        return Response.redirect(url.href, 308);
      }
    }
    // Public pages must work on both hosts, including on networks that block
    // the apex. Keep SEO canonical URLs in metadata and move only legacy paths.
    if (request.method === "GET" || request.method === "HEAD") {
      const legacy = /^\/partners-lp(\/register)?\/?$/.exec(url.pathname);
      const formerRecruitment = /^\/partners\/?$/.test(url.pathname);
      if (legacy || formerRecruitment) {
        url.pathname = legacy?.[1] ? "/business/register/" : "/business/";
        return withSecurityHeaders(new Response(null, {
          status: formerRecruitment ? 302 : 308,
          headers: { location: url.href, "cache-control": "no-store" },
        }));
      }
    }

    if (url.pathname === "/api/creator-office") {
      if(env.KH_ENV==="staging" || !isD1Like(env.DB)) return new Response(null,{status:403});
      return withSecurityHeaders(await creatorOffice(d1Db(env.DB),request,env));
    }

    // Keep existing bookmarks and mailed links working; query strings survive.
    // No fragment is supplied, so browsers retain password-token fragments.
    if (/^\/hotel(?:\/|$)/.test(url.pathname)) {
      url.pathname = url.pathname.replace(/^\/hotel/, "/partner");
      if (!url.pathname.endsWith("/")) url.pathname += "/";
      return withSecurityHeaders(new Response(null, { status: 308, headers: {
        location: url.toString(), "cache-control": "no-store", "x-robots-tag": "noindex, nofollow",
      } }));
    }

    if (REFERRAL_PATH.test(url.pathname)) return withSecurityHeaders(await referralArrival(request, env, url));

    if (url.pathname === "/.well-known/security.txt" || url.pathname === "/security.txt") {
      return withSecurityHeaders(new Response(SECURITY_TXT, {
        headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=86400" },
      }));
    }

    // A smaller copy of a photo (scripts/generate-image-variants.mjs) that is not among the
    // static files, for example on a dev server that has not built them. Static files are
    // served before the Worker runs, so only a missing copy arrives here: send the original.
    const missingCopy = /^\/img-r\/\d+(\/images\/[A-Za-z0-9/_.-]+\.(?:jpe?g|png|webp))\.webp$/i.exec(url.pathname);
    if (missingCopy) {
      return withSecurityHeaders(new Response(null, { status: 302, headers: { location: missingCopy[1], "cache-control": "public, max-age=300" } }));
    }

    // A map of the public site for AI assistants (lib/llms-txt.ts).
    if (url.pathname === "/llms.txt") {
      return withSecurityHeaders(new Response(llmsTxt ??= buildLlmsTxt({ golfLive: env.GOLFPAQ_LIVE === "true" }), {
        headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" },
      }));
    }

    // The public www alias shares published reviews, but keeps its own request
    // origin for booking validation, cookies and redirects. Never alias staging.
    const reviewHost = url.hostname === "www.kamehame-japan.com" ? "kamehame-japan.com" : url.hostname;
    const siteGolfEnabled = reviewHost === "kamehame-japan.com" && env.KH_ENV !== "staging";
    if (isSiteGolfReviewPhoto(url.pathname)) {
      if (!siteGolfEnabled) return withSecurityHeaders(new Response("Not found", { status: 404 }));
      return withSecurityHeaders(await serveSiteGolfReviewPhoto(request, env.MEDIA, env.IMAGES));
    }

    if (url.pathname === "/_vinext/image") {
      const allowedWidths = [...DEFAULT_DEVICE_SIZES, ...DEFAULT_IMAGE_SIZES];
      const res = await handleImageOptimization(request, {
        fetchAsset: (path) => env.ASSETS.fetch(new Request(new URL(path, request.url))),
        transformImage: async (body, { width, format, quality }) => {
          const result = await env.IMAGES.input(body).transform(width > 0 ? { width } : {}).output({ format, quality });
          return result.response();
        },
      }, allowedWidths);
      return withSecurityHeaders(res);
    }

    // The document language: the app's root layout cannot see the locale
    // segment of the URL, so it reads it from this header (app/layout.tsx).
    const lang = /^\/business(?:\/|$)/.test(url.pathname) ? "ja" : url.pathname.match(/^\/(en|es|ja|fr|zh-tw|ko)(?:\/|$)/)?.[1];
    const portalArea = url.pathname.match(/^\/(partner|ops)(?:\/|\.rsc$|$)/)?.[1];
    const siteGolfPage = isSiteGolfReviewPage(reviewHost, url.pathname, env.KH_ENV);
    let req = request;
    if (portalArea || request.headers.has("x-kh-portal-area") || lang || siteGolfPage || request.headers.has(SITE_GOLF_REVIEW_HEADER)) {
      const headers = new Headers(request.headers);
      headers.delete("x-kh-portal-area");
      if (portalArea) headers.set("x-kh-portal-area", portalArea);
      if (lang || portalArea) headers.set("x-kh-lang", lang ?? "ja");
      // Only this Worker may say the current request is a published site page.
      headers.delete(SITE_GOLF_REVIEW_HEADER);
      if (siteGolfPage) headers.set(SITE_GOLF_REVIEW_HEADER, "1");
      req = new Request(request, { headers });
    }
    const res = await handler.fetch(req, env, ctx);
    const out = withSecurityHeaders(closeDocumentLast(res));
    // AI agents are logged with the public page they read; everyone else may count as a guest view.
    if (env.KH_ENV !== "staging" && !recordAiVisit(request, out, publicPageOf) && isD1Like(env.DB) && lang) ctx.waitUntil(recordView(d1Db(env.DB),request,out).catch(()=>console.error("View count unavailable")));
    if (portalArea || siteGolfPage) out.headers.set("cache-control", "no-store");
    if ((lang === "ko" && !koreanIndexablePath(url.pathname)) || portalArea || PRIVATE_PAGE.test(url.pathname) || env.KH_ENV === "staging") out.headers.set("x-robots-tag", "noindex, nofollow");
    return out;
  },
};

const scheduled = {
  /** Every five minutes (vite.config.ts triggers): ask the ledger whether
   *  checkout is ready and publish the answer to KV for the page renders. */
  async scheduled(_event: unknown, env: Env, ctx: ExecutionContext) {
    if (env.KH_ENV!=="staging" && isD1Like(env.DB) && env.CREATOR_SHEET_ID) {
      ctx.waitUntil(runOutreach(d1Db(env.DB),env).catch(()=>console.error("Creator sheet sync unavailable")));
    }
    if(env.KH_ENV!=="staging" && isD1Like(env.DB))ctx.waitUntil(syncMetrics(d1Db(env.DB),office).catch(()=>console.error("Listing metrics unavailable")));
    if(env.KH_ENV!=="staging" && isD1Like(env.DB) && env.AI)ctx.waitUntil(translateOffers(d1Db(env.DB),env.AI).catch(()=>console.error("Offer translation unavailable")));
    if(env.KH_ENV!=="staging" && isD1Like(env.DB))ctx.waitUntil(deliverCreatorMail(d1Db(env.DB),env).catch(()=>console.error("Creator review email failed")));
    if(env.KH_ENV!=="staging" && isD1Like(env.DB) && env.SLACK_WEBHOOK_URL){
      ctx.waitUntil(notifyListings(d1Db(env.DB),env.SLACK_WEBHOOK_URL).catch(()=>console.error("Listing notification failed")));
      ctx.waitUntil(notifyCreators(d1Db(env.DB),env.SLACK_WEBHOOK_URL).catch(()=>console.error("Creator notification failed")));
    }
    ctx.waitUntil((async()=>{if(isD1Like(env.DB)){try{await syncLedger(d1Db(env.DB),env);}catch{console.error('business ledger sync: failed; previous records retained');}}})());
    ctx.waitUntil(publishCheckoutReady(env as unknown as Parameters<typeof publishCheckoutReady>[0]));
    ctx.waitUntil((async () => {
      // The partner's schedule (at most every three hours), then English for a few
      // tours' details per tick while the pages are on (staging or GOLFPAQ_LIVE).
      // Settlement: issued statements past their dispute window count as acknowledged (lib/portal/settlement.ts).
      if (isD1Like(env.DB)) { try { await autoAcknowledge(d1Db(env.DB)); } catch (e) { console.error("settlement auto-acknowledge:", e instanceof Error ? e.message : e); } }
      // Booking relay: shared quotes past their date close, and their Checkout sessions with them (lib/portal/cases.ts).
      if (isD1Like(env.DB)) { try { await expireQuotes(d1Db(env.DB), env as unknown as Parameters<typeof expireQuotes>[1]); } catch (e) { console.error("case quotes expire:", e instanceof Error ? e.message : e); } }
      try { await refreshGolfpaqSnapshot(env.READY_STATE); } catch (e) { console.error("golfpaq refresh:", e instanceof Error ? e.message : "unavailable"); }
      if (env.AI && golfpaqVisible(env)) {
        try {
          const names = await loadCourseNames(isD1Like(env.DB) ? d1Db(env.DB) : null);
          const done = await translatePendingGolfpaq(env.READY_STATE, env.AI, { hasName: (c) => !!names[normaliseCourseName(c)]?.en });
          if (done.details || done.names) console.log("golfpaq translate:", JSON.stringify(done));
        } catch (e) { console.error("golfpaq translate:", e instanceof Error ? e.message : "failed"); }
      }
    })());
  },
};

export default { ...worker, ...scheduled };
