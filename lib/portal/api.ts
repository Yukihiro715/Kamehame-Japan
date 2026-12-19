import { experienceCheckoutEnabled } from "@/lib/experience-checkout";
import * as partnerPayments from "./partner-payments";
import { ledgerState, syncLedger, resolveLedgerReview } from "@/lib/business/ledger-sync";
import * as business from "@/lib/business/storage";
import { sync as syncBusiness, syncSources, type BusinessEnv } from "@/lib/business/sync";
import { productProvider } from "@/lib/business/providers";
import { catalogFor, previewsFor } from "@/lib/catalog";
import { officialBrochureCatalog, officialBrochureInput, officialBrochureLanguage } from "./official-brochures";
import { brochureExperiences, readBrochureConfig, saveBrochureBrand, saveBrochurePrice } from "./brochures";
import { deliverTicket, guideSettings, saveGuide } from "./guest-guide";
import { saveBank, readBank } from "./bank";
import { demoDashboard, demoPopularity, demoReservations, demoBalance, demoQuarters, demoCases, demoCase } from "./demo-data";
import { initialRules, validRules, type GuideRules } from "./guide-rules";
import { passwordLogin, requestPassword, setPassword, provisionPassword, changeInitialPassword, changePartnerPassword } from "./password-auth";
/** The portal API: one entry point, routed by path, every handler scoped on
 *  the server. Mounted at /api/portal/<path> (app/api/portal/[...path]/route.ts).
 *
 *  Rules for every request (要件 12):
 *  - nothing works without the ledger database;
 *  - state changes need a same-origin Origin header and the x-kh-portal header
 *    (no cross-site form or fetch can add it);
 *  - the signed-in user comes from the session cookie and their memberships,
 *    read fresh each time; hotel users only ever see their own hotels. */
import { popularOverview, savePopularSetting } from "@/lib/popular";
import { isBucket, listReviewSubmissions, serveMedia } from "@/lib/review-media";
import { partnerNotifications, readAnnouncement } from "./notifications";
import { parseFeatures, requireFeature } from "./partner";
import * as cases from "./cases";
import { notifyCase } from "./case-notify";
import * as settle from "./settlement";
import { disputeResolvedMail, mailLangOf, payoutPaidMail, sendPortalMail, statementIssuedMail, type MailLang } from "./mail";
import { d1Db, isD1Like, jstDate, type SqlDb } from "@/lib/referral/db";
import { OPS_MASTER_EMAIL, CASE_ROLES, canSeeHotel, canSeeProfile, hasSiteRole, hotelIdsOf, inviteMember, sendMembershipInvite, opsRole, principalFromRequest, normalizeEmail, validEmail, revokeMembership, disableUser, sessionCookie, signOut, HOTEL_ROLES, OPS_ROLES, type Principal, type Role } from "./auth";
import { targetFor, createLink, linksOfHotel, materialLinks, publicLinkUrl, setLinkStatus, MEDIUMS, type Medium } from "./links-admin";
import { experienceTerms, experiencePopularity, hotelDashboard, hotelReservations } from "./metrics";
import * as ops from "./ops";
import { busEnquiryDetail, busEnquiryList, busEnquiryResendPartner, busEnquirySetNote, busEnquirySetStatus } from "@/lib/golfpaq-ops";
import type { GolfpaqEnquiryEnv } from "@/lib/golfpaq-enquiry";
import { golfpaqVisible, readGolfpaqSnapshot } from "@/lib/golfpaq";
import { courseList, loadAutoNames, saveCourse } from "@/lib/golf-courses-db";
import { qrPng, qrSvg } from "./qr";
import { ApiError, bad, forbidden, int, isoDate, json, notFound, periodBounds, presetPeriod, readJson, resolvePublicOrigin, str } from "./util";
import type { PortalMailEnv } from "./mail";

export type PortalEnv = BusinessEnv & PortalMailEnv & GolfpaqEnquiryEnv & cases.StripeEnv & { DB?: unknown; MEDIA?: unknown; PORTAL_BANK_KEY?: string; PARTNER_GOOGLE_MAPS_KEY?: string; PARTNER_GOOGLE_MAPS_ID?: string };

export async function handlePortalApi(request: Request, env: PortalEnv, path: string[]): Promise<Response> {
  try {
    if (!isD1Like(env.DB)) throw new ApiError(503, "ledger_unavailable");
    const db = d1Db(env.DB);
    const url = new URL(request.url);
    const method = request.method.toUpperCase();
    if (method !== "GET") {
      if (request.headers.get("origin") !== url.origin || request.headers.get("x-kh-portal") !== "1") throw forbidden();
    }
    const ctx: Ctx = { db, env, request, url, path, method, secure: url.protocol === "https:", origin: url.origin };
    const [head, ...rest] = path;
    // `return await`: a rejection from the handler must land in the catch below.
    if (head === "auth") return await auth(ctx, rest);
    if (head === "hotel") return await hotel(ctx, rest);
    if (head === "ops") return await opsApi(ctx, rest);
    throw notFound();
  } catch (err) {
    if (err instanceof ApiError) return json({ ok: false, error: err.code, message: err.message !== err.code ? err.message : undefined }, err.status);
    console.error("portal api", err instanceof Error ? err.message : err);
    return json({ ok: false, error: "internal" }, 500);
  }
}

import { verifyDemoLogin } from "./demo-auth";
import { DEMO_EMAIL, DEMO_SESSION_SECONDS } from "./demo-config";

interface Ctx { db: SqlDb; env: PortalEnv; request: Request; url: URL; path: string[]; method: string; secure: boolean; origin: string }

const q = (ctx: Ctx, name: string) => ctx.url.searchParams.get(name) ?? undefined;
function period(ctx: Ctx) {
  const preset = presetPeriod(q(ctx, "period") ?? "this_month");
  const from = isoDate(q(ctx, "from")), to = isoDate(q(ctx, "to"));
  if (from && to && from <= to) return { from, to };
  return preset ?? presetPeriod("this_month")!;
}
const publicOrigin = (ctx: Ctx) => resolvePublicOrigin(ctx.db, ctx.env, ctx.origin);

// ---- auth -------------------------------------------------------------------

async function auth(ctx: Ctx, path: string[]): Promise<Response> {
  const kind = (b: Record<string, unknown>) => (b.kind === "ops" ? "ops" : "hotel");
  if (ctx.method !== "POST") throw notFound();
  const body = await readJson(ctx.request);
  const ip = ctx.request.headers.get("cf-connecting-ip") ?? "unknown";
  if (path[0] === "partner-password-change") {
    const p = await requireHotelUser(ctx);
    if (p.demo) throw forbidden();
    if (!await changePartnerPassword(ctx.db, p, body.currentPassword, body.password, ip)) throw bad("password_change_invalid");
    return json({ ok: true }, 200, { "set-cookie": sessionCookie("hotel", "", ctx.secure, 0) });
  }
  if (path[0] === "password-change-initial") {
    const p = await principalFromRequest(ctx.db, ctx.request, "ops");
    if (!p) throw new ApiError(401,"unauthenticated");
    const ok = await changeInitialPassword(ctx.db,p,{password:body.password,currentPassword:body.currentPassword},ip);
    return json({ok,...(ok?{}:{error:"password_change_invalid",message:"仮パスワードを確認し、異なる8〜128文字（大文字・小文字・記号を含む）のパスワードを設定してください。"})},ok?200:400);
  }
  if (["password-login", "password-request", "password-set"].includes(path[0])) {
    if (body.kind !== "hotel" && body.kind !== "ops") throw forbidden();
    if (path[0] === "password-request") return json(await requestPassword(ctx.db, ctx.env, { kind: kind(body), email: body.email, ip, origin: await publicOrigin(ctx) }));
    if (path[0] === "password-set") {
      const ok = await setPassword(ctx.db, { kind: kind(body), token: body.token, password: body.password, ip });
      return json({ ok, ...(ok ? {} : { error: "password_reset_invalid" }) }, ok ? 200 : 400);
    }
    const r = await passwordLogin(ctx.db, { kind: kind(body), email: body.email, password: body.password, ip });
    if (!r.ok || !r.token) return json({ ok: false, error: r.error === "locked" ? "password_locked" : "password_invalid" }, r.error === "locked" ? 429 : 401);
    return json({ ok: true }, 200, { "set-cookie": sessionCookie(kind(body), r.token, ctx.secure) });
  }
  if (path[0] === "demo-login") {
    const r = await verifyDemoLogin(ctx.db, { email: body.email, password: body.password, kind: body.kind, ip: ctx.request.headers.get("cf-connecting-ip") ?? "unknown" });
    if (!r.ok || !r.token) return json({ ok: false, error: r.error === "locked" ? "demo_locked" : "demo_invalid" }, r.error === "locked" ? 429 : 401);
    return json({ ok: true, expiresAt: r.expiresAt }, 200, { "set-cookie": sessionCookie("hotel", r.token, ctx.secure, DEMO_SESSION_SECONDS) });
  }
  if (path[0] === "request-code" || path[0] === "verify") throw new ApiError(410, "password_required", "メールアドレスとパスワードでログインしてください。");
  if (path[0] === "signout") {
    const k = kind(body);
    await signOut(ctx.db, ctx.request, k);
    return json({ ok: true }, 200, { "set-cookie": sessionCookie(k, "", ctx.secure) });
  }
  throw notFound();
}

// ---- hotel portal -----------------------------------------------------------

async function requireHotelUser(ctx: Ctx): Promise<Principal> {
  const p = await principalFromRequest(ctx.db, ctx.request, "hotel");
  if (!p) throw new ApiError(401, "unauthenticated");
  return p;
}
function hotelScope(ctx: Ctx, p: Principal, body?: Record<string, unknown>): string {
  const ids = hotelIdsOf(p);
  const want = q(ctx, "hotel") ?? (body && typeof body.hotel === "string" ? body.hotel : undefined);
  if (want) { if (!canSeeHotel(p, want)) throw forbidden(); return want; }
  if (!ids.length) throw forbidden();
  return ids[0];
}

/** Billing contacts of every site a settlement profile covers, for statement notices. */
async function billingRecipients(ctx: Ctx, profileId: string, statement = false): Promise<{ emails: { to: string; lang: MailLang }[]; entityName: string }> {
  const rows = await ctx.db.all<{ email: string; lang: string }>(
    `SELECT DISTINCT u.email, u.lang FROM memberships m JOIN users u ON u.id = m.user_id
      WHERE m.role = 'hotel_billing' AND m.scope_type = 'hotel' AND m.revoked_at IS NULL AND u.status != 'disabled'
        AND m.scope_id IN (SELECT hotel_id FROM settlement_profile_hotels WHERE profile_id = ? AND (valid_to IS NULL OR valid_to > ?))`, [profileId, jstDate()]);
  const le = await ctx.db.first<{ name: string; contact_email: string | null; statement_email: string | null; login_email: string | null }>(`SELECT le.name, le.contact_email, le.statement_email, le.login_email FROM settlement_profiles p JOIN partner_legal_entities le ON le.id = p.legal_entity_id WHERE p.id = ?`, [profileId]);
  if (statement && le?.statement_email) return { emails: [{ to: le.statement_email, lang: mailLangOf(rows.find(r => r.email === le.statement_email)?.lang) }], entityName: le.name };
  const emails = rows.map((r) => ({ to: r.email, lang: mailLangOf(r.lang) }));
  const fallback = (statement && le?.login_email) || le?.contact_email;
  if (!emails.length && fallback) emails.push({ to: fallback, lang: "ja" });
  return { emails, entityName: le?.name ?? "" };
}
const csvResponse = (csv: string, name: string) => new Response(csv, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="${name}"`, "cache-control": "private, no-store", "x-robots-tag": "noindex, nofollow" } });
/** Sites of a statement's profile the user may see at all. */
async function statementVisible(ctx: Ctx, p: Principal, statementId: string): Promise<{ s: settle.StatementRow; billing: boolean }> {
  const s = await settle.getStatement(ctx.db, statementId);
  if (s.status === "draft") throw notFound();
  const sites = await ctx.db.all<{ hotel_id: string }>(`SELECT hotel_id FROM settlement_profile_hotels WHERE profile_id = ?`, [s.profile_id]);
  if (!sites.some((h) => canSeeHotel(p, h.hotel_id))) throw notFound();
  for (const h of sites) if (canSeeHotel(p, h.hotel_id)) await requireFeature(ctx.db, h.hotel_id, "settlement");
  return { s, billing: await canSeeProfile(ctx.db, p, s.profile_id) };
}

async function hotel(ctx: Ctx, path: string[]): Promise<Response> {
  const p = await requireHotelUser(ctx);
  if (p.demo && ctx.method !== "GET") throw new ApiError(403, "demo_read_only", "デモは閲覧専用です。予約・リンク発行・設定変更はできません。");
  const [head, sub] = path;
  if (head === "me" && ctx.method === "GET") {
    const ids = hotelIdsOf(p);
    const hotels = ids.length ? await ctx.db.all<{ id: string; name: string; public_id: string; status: string; brochure_url: string | null; site_kind: string; features_json: string | null }>(`SELECT h.id, h.name, public_id, h.status, brochure_url, site_kind, features_json, le.partner_type FROM hotels h JOIN partner_legal_entities le ON le.id=h.legal_entity_id WHERE h.id IN (${ids.map(() => "?").join(",")}) ORDER BY h.name`, ids) : [];
    return json({ ok: true, user: { email: p.email, name: p.name, lang: p.lang }, demo: p.demo === true, memberships: p.memberships, hotels: hotels.map(({ features_json, ...h }) => ({ ...h, features: parseFeatures(features_json) })) });
  }
  if (head === "profile" && !sub && ctx.method === "POST") {
    const { name } = await readJson(ctx.request);
    if (typeof name !== "string" || !name.trim() || name.trim().length > 120) throw bad("invalid_name");
    await ctx.db.run("UPDATE users SET name = ? WHERE id = ?", [name.trim(), p.userId]);
    return json({ ok: true });
  }
  if (head === "lang" && ctx.method === "POST") {
    // The language the user reads the portal and its mails in (migration 0011).
    const b = await readJson(ctx.request);
    const lang = mailLangOf(b.lang);
    await ctx.db.run(`UPDATE users SET lang = ? WHERE id = ?`, [lang, p.userId]);
    return json({ ok: true, lang });
  }
  if (head === "card") {
    const body = ctx.method === "POST" ? await readJson(ctx.request) : undefined;
    const site = hotelScope(ctx, p, body);
    await requireFeature(ctx.db, site, "cases");
    const agency = await ctx.db.first(`SELECT 1 FROM hotels h JOIN partner_legal_entities le ON le.id=h.legal_entity_id
      WHERE h.id=? AND le.partner_type='agency'`, [site]);
    if (!agency) throw forbidden();
    if (ctx.method === "GET" && !sub) {
      if (!hasSiteRole(p, site, ...CASE_ROLES)) throw forbidden();
      return json({ ok: true, ...await partnerPayments.partnerCardStatus(ctx.db, ctx.env, site) });
    }
    if (ctx.method === "POST" && sub === "setup") {
      if (!hasSiteRole(p, site, "partner_manager")) throw forbidden();
      return json({ ok: true, ...await partnerPayments.startPartnerCardSetup(ctx.db, ctx.env, site, ctx.origin) });
    }
    throw notFound();
  }
  if (head === "brochures") {
    const body = ctx.method === "POST" ? await readJson(ctx.request, 300000) : undefined;
    const hotelId = hotelScope(ctx, p, body);
    const features = parseFeatures((await ctx.db.first<{ features_json: string | null }>(`SELECT features_json FROM hotels WHERE id=?`,[hotelId]))?.features_json);
    if (!features.refer && !features.cases) throw forbidden();
    const agency = await ctx.db.first("SELECT 1 FROM hotels h JOIN partner_legal_entities le ON le.id=h.legal_entity_id WHERE h.id=? AND le.partner_type='agency'", [hotelId]);
    if (!agency && !p.demo) throw forbidden();
    const canManage = hasSiteRole(p,hotelId,"partner_manager"), canPrice = hasSiteRole(p,hotelId,...CASE_ROLES);
    if (ctx.method === "GET" && !sub) {
      const config = await readBrochureConfig(ctx.db,hotelId);
      if(p.demo) {
        config.brand = { companyName:"KAMEHAME デモ旅行社",logoDataUrl:null,accentColor:"#b74908",contactEmail:"sample@example.invalid",contactPhone:"",contactUrl:"" };
        config.prices = Object.fromEntries([
          ['shibuya-ramen-class',29800],['kanji-name-calligraphy',35000],['nerima-herbal-bath-private-spa',29800],
        ].map(([slug,amount])=>[slug,{priceJpy:Number(amount),priceUnit:'person' as const,priceMode:'fixed' as const,priceNote:'サンプルの案内価格です。ご希望日時をお問い合わせください。',priceNoteEn:'Sample quoted price. Please enquire about your preferred date.'}]));
      }
      return json({ ok:true,...config,experiences:brochureExperiences(),canManage,canPrice,demo:p.demo===true });
    }
    if (ctx.method === "POST" && sub === "brand") {
      if(!canManage) throw forbidden();
      return json({ok:true,brand:await saveBrochureBrand(ctx.db,hotelId,body!,p.userId)});
    }
    if (ctx.method === "POST" && sub === "price") {
      if(!canPrice) throw forbidden();
      return json({ok:true,price:await saveBrochurePrice(ctx.db,hotelId,body!,p.userId)});
    }
    throw notFound();
  }
  if (head === "dashboard" && ctx.method === "GET") {
    const hotelId = hotelScope(ctx, p);
    const range = period(ctx);
    if (p.demo) return json({ok:true, hotel:hotelId, ...demoDashboard(range)});
    const features = parseFeatures((await ctx.db.first<{features_json:string}>("SELECT features_json FROM hotels WHERE id=?", [hotelId]))?.features_json);
    const canViewCases = features.cases && hasSiteRole(p,hotelId,...CASE_ROLES);
    const {start,end} = periodBounds(range.from,range.to);
    const [metrics, counts, bank, inbox] = await Promise.all([
      hotelDashboard(ctx.db,hotelId,range),
      ctx.db.first<{open:number; confirmed:number}>(`WITH visible AS (
        SELECT c.created_at,c.reservation_id,c.status FROM partner_cases c WHERE c.site_id=? AND ?=1
        AND (?=1 OR c.created_by_user_id=? OR c.assignee_user_id=?)
      ), bookings AS (
        SELECT c.created_at,CASE WHEN c.status IN ('cancelled','unavailable') OR r.status IN ('cancelled','no_show') THEN 'closed'
          WHEN r.status IN ('confirmed','completed') OR c.status IN ('confirmed','performed') THEN 'confirmed' ELSE 'open' END stage
        FROM visible c LEFT JOIN reservations r ON r.id=c.reservation_id
        UNION ALL SELECT r.created_at,CASE WHEN r.status IN ('confirmed','completed') THEN 'confirmed'
          WHEN r.status IN ('provisional','arranging') THEN 'open' ELSE 'closed' END
        FROM reservations r JOIN reservation_referrals rr ON rr.reservation_id=r.id
        WHERE rr.hotel_id=? AND rr.status!='removed' AND NOT EXISTS(SELECT 1 FROM visible c WHERE c.reservation_id=r.id)
      ) SELECT COUNT(CASE WHEN stage='open' THEN 1 END) AS open,COUNT(CASE WHEN stage='confirmed' THEN 1 END) AS confirmed
        FROM bookings WHERE created_at>=? AND created_at<?`,[hotelId,Number(canViewCases),Number(hasSiteRole(p,hotelId,"partner_manager")),p.userId,p.userId,hotelId,start,end]),
      features.settlement ? ctx.db.first<{id:string; registered:number}>(`SELECT p.id,p.bank_details_masked IS NOT NULL AS registered
        FROM settlement_profile_hotels h JOIN settlement_profiles p ON p.id=h.profile_id WHERE h.hotel_id=? AND h.valid_from<=?
        AND (h.valid_to IS NULL OR h.valid_to>?) AND (p.valid_to IS NULL OR p.valid_to>?) ORDER BY h.valid_from DESC LIMIT 1`,[hotelId,jstDate(),jstDate(),jstDate()]) : null,
      canViewCases ? cases.partnerChatInbox(ctx.db,p,hotelId,true,3,0,"",false) : null,
    ]);
    return json({ok:true, hotel:hotelId, ...metrics, bookingCounts:counts, tasks:{
      unread:inbox?.total ?? 0, conversations:inbox?.rows ?? [], bank:!features.settlement || bank?.registered ? null :
        !bank ? "no-profile" : await canSeeProfile(ctx.db,p,bank.id) ? "register" : "ask-billing",
    }});
  }
  if (head === "experiences" && ctx.method === "GET") {
    const hotelId = hotelScope(ctx, p);
    const options = new Map(cases.experienceOptions().map((o) => [o.slug, o]));
    const features = parseFeatures((await ctx.db.first<{ features_json: string | null }>(`SELECT features_json FROM hotels WHERE id = ?`, [hotelId]))?.features_json);
    const relay = features.cases && hasSiteRole(p, hotelId, ...CASE_ROLES);
    const popularity = p.demo ? demoPopularity() : await experiencePopularity(ctx.db);
    const experiences = (await experienceTerms(ctx.db, Date.now(), hotelId)).map((e) => { const o = options.get(e.slug); const mode = o?.bookingMode ?? "request"; return { ...e, popularityRank: popularity.get(e.slug) ?? null, bookingMode: mode, bookingModeJa: cases.BOOKING_MODE_JA[mode] }; });
    const map = ctx.env.PARTNER_GOOGLE_MAPS_KEY && ctx.env.PARTNER_GOOGLE_MAPS_ID
      ? { key: ctx.env.PARTNER_GOOGLE_MAPS_KEY, id: ctx.env.PARTNER_GOOGLE_MAPS_ID } : null;
    return json({ ok: true, experiences, relay, map, busGolf: options.get(cases.BUS_GOLF_SLUG) ?? null });
  }
  if (head === "reservations" && ctx.method === "GET") {
    const hotelId = hotelScope(ctx, p);
    const f = { from: isoDate(q(ctx, "from")) ?? undefined, to: isoDate(q(ctx, "to")) ?? undefined, experienceFrom: isoDate(q(ctx, "experienceFrom")) ?? undefined, experienceTo: isoDate(q(ctx, "experienceTo")) ?? undefined, experience: q(ctx, "experience"), status: q(ctx, "status"), ref: q(ctx, "ref"), q: q(ctx, "q"), sort: q(ctx, "sort"), direction: q(ctx, "direction"), limit: int(q(ctx, "limit")) ?? undefined, offset: int(q(ctx, "offset")) ?? undefined };
    return json({ ok: true, hotel: hotelId, ...(p.demo ? demoReservations(f) : await hotelReservations(ctx.db, hotelId, f)) });
  }
  if (head === "demo-material" && ctx.method === "GET") {
    if (!p.demo) throw notFound();
    hotelScope(ctx, p);
    const slug = q(ctx, "experience") || null;
    targetFor(slug);
    const url = `https://example.invalid/demo/${slug ?? "all"}`;
    return json({ok:true, qr:{id:`demo-qr:${slug ?? "all"}`,url},url:{id:`demo-url:${slug ?? "all"}`,url}});
  }
  if (head === "official-brochures") {
    const body=ctx.method==='POST'?await readJson(ctx.request):{};
    const hotelId=hotelScope(ctx,p,body);
    await requireFeature(ctx.db,hotelId,'refer');
    if(ctx.method==='GET'&&!sub)return json({ok:true,...officialBrochureCatalog()});
    if((ctx.method==='POST'&&sub==='prepare')||(ctx.method==='GET'&&sub==='demo'&&p.demo)) {
      const lang=officialBrochureLanguage(ctx.method==='POST'?body.lang:q(ctx,'lang'));
      const slug=str(ctx.method==='POST'?body.experience:q(ctx,'experience'),80)||null;
      const input=await officialBrochureInput(ctx.db,hotelId,lang,slug,await publicOrigin(ctx),p.email,p.demo===true);
      return json({ok:true,input});
    }
    throw notFound();
  }
  if (head === "materials") {
    const body = ctx.method === "POST" ? await readJson(ctx.request) : {};
    const hotelId = hotelScope(ctx, p, body);
    await requireFeature(ctx.db, hotelId, "refer");
    const origin = await publicOrigin(ctx);
    if (ctx.method === "POST") {
      // Create (or fetch) the pair of links for one target.
      const slug = str(body.experience, 80) || null;
      const pair = await materialLinks(ctx.db, hotelId, slug, p.email);
      return json({ ok: true, qr: { id: pair.qr.id, url: publicLinkUrl(origin, pair.qr.token) }, url: { id: pair.url.id, url: publicLinkUrl(origin, pair.url.token) } });
    }
    const h = await ctx.db.first<{ brochure_url: string | null; name: string }>(`SELECT brochure_url, name FROM hotels WHERE id = ?`, [hotelId]);
    const links = (await linksOfHotel(ctx.db, hotelId)).filter((l) => l.status === "active").map((l) => ({ id: l.id, experience: l.experience_slug, medium: l.medium, kind: l.kind, label: l.label, url: publicLinkUrl(origin, l.token), createdAt: l.created_at }));
    return json({ ok: true, hotel: hotelId, hotelName: h?.name, brochureUrl: h?.brochure_url ?? null, links });
  }
  if (head === "qr" && ctx.method === "GET") {
    if (p.demo && q(ctx,"link")?.startsWith("demo-qr:")) {
      hotelScope(ctx,p);
      const slug = q(ctx,"link")!.slice(8);
      targetFor(slug === "all" ? null : slug);
      return qrResponse(`https://example.invalid/demo/${slug}`,q(ctx,"format"),"demo-sample");
    }
    const link = await ctx.db.first<{ id: string; token: string; hotel_id: string | null }>(`SELECT id, token, hotel_id FROM referral_links WHERE id = ?`, [q(ctx, "link") ?? ""]);
    if (!link || !link.hotel_id || !canSeeHotel(p, link.hotel_id)) throw notFound();
    return qrResponse(publicLinkUrl(await publicOrigin(ctx), link.token), q(ctx, "format"), `kamehame-${link.id}`);
  }
  if (head === "bank" && ctx.method === "POST") {
    const body = await readJson(ctx.request), profileId = str(body.profileId,100);
    if (!await canSeeProfile(ctx.db,p,profileId)) throw forbidden();
    const sites = await ctx.db.all<{hotel_id:string}>(`SELECT hotel_id FROM settlement_profile_hotels WHERE profile_id=? AND valid_from<=? AND (valid_to IS NULL OR valid_to>?)`,[profileId,jstDate(),jstDate()]);
    for (const site of sites) await requireFeature(ctx.db,site.hotel_id,"settlement");
    const active = await ctx.db.first(`SELECT id FROM settlement_profiles WHERE id=? AND valid_from<=? AND (valid_to IS NULL OR valid_to>?)`,[profileId,jstDate(),jstDate()]);
    if (!active) throw forbidden();
    return json({ok:true,...await saveBank(ctx.db,profileId,body,p.email,ctx.env.PORTAL_BANK_KEY)});
  }
  if (head === "settlement" && ctx.method === "GET") {
    const hotelId = hotelScope(ctx, p);
    await requireFeature(ctx.db, hotelId, "settlement");
    if (p.demo) return json({ ok: true, hotel: hotelId, quarters: demoQuarters(), balance: demoBalance, profile: { id: "demo-profile", name: "デモ用の精算設定（サンプル）", min_payout_jpy: 3000, bank_details_masked: "サンプル銀行 本店 普通 ****1234", dispute_days: 14, fee_borne_by: "company", bank_fee_jpy: 0 }, billing: false, statements: [] });
    const balancePromise = Promise.all([
      ctx.db.first<{net:number}>(`SELECT COALESCE(SUM(commission_net_jpy),0) net FROM commission_entries WHERE hotel_id=? AND status IN ('confirmed','adjusted') AND statement_id IS NULL`,[hotelId]),
      settle.paidTotalForHotel(ctx.db,hotelId),
    ]).then(([row,paid])=>({unpaidNet:row?.net ?? 0,unpaidTaxRef:Math.round((row?.net ?? 0)/10),paid}));
    const profilePromise = ctx.db.first<{ id: string; name: string; min_payout_jpy: number; bank_details_masked: string | null; payee_name: string | null; dispute_days: number; fee_borne_by: string; bank_fee_jpy: number }>(
      `SELECT p.id, p.name, p.min_payout_jpy, p.bank_details_masked, p.payee_name, p.dispute_days, p.fee_borne_by, p.bank_fee_jpy FROM settlement_profile_hotels ph JOIN settlement_profiles p ON p.id = ph.profile_id WHERE ph.hotel_id = ? AND ph.valid_from <= ? AND (ph.valid_to IS NULL OR ph.valid_to > ?) AND (p.valid_to IS NULL OR p.valid_to > ?) ORDER BY ph.valid_from DESC LIMIT 1`, [hotelId, jstDate(), jstDate(), jstDate()]);
    const historyPromise = ctx.db.all<{profile_id:string}>(`SELECT DISTINCT profile_id FROM settlement_profile_hotels WHERE hotel_id=? AND valid_from<=?`,[hotelId,jstDate()]);
    const statementsPromise = historyPromise.then(history=>settle.statementsOfProfiles(ctx.db,history.map(r=>r.profile_id)));
    const [profile,statements,balance,billing,quarters] = await Promise.all([profilePromise,statementsPromise,balancePromise,
      profilePromise.then(profile=>profile ? canSeeProfile(ctx.db,p,profile.id) : false),
      statementsPromise.then(statements=>settle.partnerQuarterPayments(ctx.db,hotelId,statements))]);
    return json({ ok: true, hotel: hotelId, quarters, balance, profile, billing, statements });
  }
  if (head === "statements" && sub) {
    const [, id, action] = path;
    const { s, billing } = await statementVisible(ctx, p, id);
    if (!action && ctx.method === "GET") { const d = await settle.statementDetail(ctx.db, id); return json({ ok: true, ...d, billing }); }
    if (action === "csv" && ctx.method === "GET") return csvResponse(settle.statementCsv(await settle.statementDetail(ctx.db, id)), `kamehame-statement-${s.period}.csv`);
    if (!billing) throw forbidden();
    if (action === "acknowledge" && ctx.method === "POST") { await settle.acknowledgeStatement(ctx.db, id, p.email); return json({ ok: true }); }
    if (action === "dispute" && ctx.method === "POST") { const b = await readJson(ctx.request); return json({ ok: true, ...(await settle.raiseDispute(ctx.db, id, { reason: b.reason, itemId: b.itemId, by: p.email })) }); }
  }
  if (head === "staff" && (ctx.method === "GET" || ctx.method === "POST")) {
    const body = ctx.method === "POST" ? await readJson(ctx.request) : undefined;
    const site = hotelScope(ctx, p, body);
    if (!hasSiteRole(p, site, "partner_manager")) throw forbidden();
    await requireFeature(ctx.db, site, "cases");
    if (!body && !sub) {
      const members = await ctx.db.all(`SELECT u.id AS userId, u.email, u.name,
        CASE WHEN MAX(m.role='partner_manager') THEN 'partner_manager' ELSE 'partner_agent' END AS role, u.status,
        EXISTS(SELECT 1 FROM partner_passwords pw WHERE pw.user_id=u.id) AS passwordSet,
        (SELECT MAX(s.created_at) FROM sessions s WHERE s.user_id=u.id AND s.kind='hotel') AS partnerLogin
        FROM memberships m JOIN users u ON u.id=m.user_id
        WHERE m.scope_type='hotel' AND m.scope_id=? AND m.revoked_at IS NULL
          AND m.role IN ('partner_agent','partner_manager') GROUP BY u.id ORDER BY u.email`, [site]);
      return json({ ok: true, members });
    }
    const hotel = await ctx.db.first<{ name: string; status: string }>("SELECT name,status FROM hotels WHERE id=?", [site]);
    if (!body || !hotel) throw notFound();
    if (sub) {
      const member = await ctx.db.first<{id:string; user_id:string; email:string; name:string; status:string}>(`SELECT m.id,m.user_id,u.email,u.name,u.status FROM memberships m JOIN users u ON u.id=m.user_id
        WHERE m.scope_type='hotel' AND m.scope_id=? AND m.role='partner_agent' AND m.user_id=? AND m.revoked_at IS NULL
        AND NOT EXISTS (SELECT 1 FROM memberships a WHERE a.scope_type='hotel' AND a.scope_id=m.scope_id AND a.user_id=m.user_id AND a.role='partner_manager' AND a.revoked_at IS NULL)`, [site,sub]);
      if (!member || member.user_id === p.userId) throw notFound();
      if (path[2] === "remove") return json({ok: await revokeMembership(ctx.db, member.id, p.email)});
      if (path[2] !== "resend" || hotel.status !== "active" || member.status === "disabled") throw forbidden();
      if (await ctx.db.first("SELECT 1 FROM partner_passwords WHERE user_id=?", [sub])) throw bad("already_configured");
      const mail = await sendMembershipInvite(ctx.db, ctx.env, {email:member.email, name:member.name, role:"partner_agent", scopeType:"hotel", scopeId:site,
        by:p.email, loginOrigin:await publicOrigin(ctx), scopeLabel:hotel.name, lang:body.lang}, sub, member.id);
      return json({ok:true, mail});
    }
    if (hotel?.status !== "active") throw bad("site_inactive");
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name || name.length > 120) throw bad("invalid_name", "担当者名を120文字以内で入力してください。");
    const email = normalizeEmail(body.email);
    if (!validEmail(email) || email === DEMO_EMAIL) throw bad("invalid_email");
    if (await ctx.db.first("SELECT 1 FROM users WHERE email=? AND status='disabled'", [email])) throw forbidden();
    const r = await inviteMember(ctx.db, ctx.env, {
      email, name, role: "partner_agent", scopeType: "hotel", scopeId: site, by: p.email,
      loginOrigin: await publicOrigin(ctx), scopeLabel: hotel.name, lang: body.lang, allowReactivation: false,
    });
    return json({ ok: true, mail: r.mail });
  }
  if (head === "case-options" && ctx.method === "GET") {
    const hotelId = hotelScope(ctx, p);
    await requireCaseRole(ctx, p, hotelId);
    const members = await ctx.db.all<{ userId: string; email: string; name: string | null; role: string }>(`SELECT u.id AS userId, u.email, u.name, m.role FROM memberships m JOIN users u ON u.id = m.user_id WHERE m.scope_type = 'hotel' AND m.scope_id = ? AND m.revoked_at IS NULL AND m.role IN ('partner_agent','partner_manager') AND u.status != 'disabled' ORDER BY u.email`, [hotelId]);
    const experiences = cases.experienceOptions("ja",await experienceCheckoutEnabled());
    const rules = await ctx.db.all<{slug:string;rules_json:string}>("SELECT slug,rules_json FROM experience_guide_rules");
    const bySlug = new Map(rules.map(r => [r.slug,JSON.parse(r.rules_json)]));
    return json({ok:true,hotel:hotelId,experiences:experiences.map(x=>({...x, guideRules:bySlug.get(x.slug) ?? initialRules})),members,me:p.userId});
  }
  if (head === "notifications") {
    const site = hotelScope(ctx, p);
    if (!sub && ctx.method === "GET") {
      const offset = Math.max(0, int(q(ctx, "offset")) ?? 0);
      return json({ ok: true, ...(p.demo ? { rows: [], total: 0 } : await partnerNotifications(ctx.db, p, site, 8, offset)) });
    }
    if (sub && ctx.method === "POST" && path[2] === "read") {
      await readAnnouncement(ctx.db, p, site, sub);
      return json({ ok: true });
    }
    throw notFound();
  }
  if (head === "chats" && ctx.method === "GET") {
    const site = hotelScope(ctx, p);
    await requireCaseRole(ctx, p, site);
    if (sub) {
      if (p.demo) throw notFound();
      const c = await cases.caseForPartner(ctx.db, p, sub);
      if (c.site_id !== site) throw notFound();
      const detail = await cases.caseDetail(ctx.db, c.id, "partner", await publicOrigin(ctx));
      const guide = await ctx.db.first<{ instructions: string }>("SELECT instructions FROM case_guest_guides WHERE case_id=?", [c.id]);
      return json({ ok: true, publicPath: detail.publicPath, meetingInstructions: guide?.instructions ?? "", guest: c.customer_name, ref: c.public_ref,
        title: detail.case.experienceTitle, titleEn: detail.case.experienceTitleEn, case: detail.case, quotes: detail.quotes,
        messages: detail.messages, reservation: detail.reservation, entry: detail.entry, schedule: detail.schedule,
        cardAuthorizations: partnerPayments.partnerPaymentsEnabled(ctx.env) });
    }
    const limit = Math.min(50, Math.max(1, int(q(ctx, "limit")) ?? 30));
    const offset = Math.max(0, int(q(ctx, "offset")) ?? 0);
    return json({ ok: true, ...(p.demo ? { rows: [], total: 0 } :
      await cases.partnerChatInbox(ctx.db, p, site, q(ctx, "unread") === "1", limit, offset, (q(ctx,"search") ?? "").trim().slice(0,120), q(ctx,"waiting") === "1")) });
  }
  if (head === "cases" && !sub) {
    if (ctx.method === "GET") {
      const hotelId = hotelScope(ctx, p);
      await requireCaseRole(ctx, p, hotelId);
      const own = !hasSiteRole(p, hotelId, "partner_manager");
      return json({ ok: true, hotel: hotelId, manager: !own, ...(p.demo ? demoCases(ctx.url.searchParams) : await cases.listCases(ctx.db, { siteIds: [hotelId], userId: own ? p.userId : undefined, readerId: p.userId, status: q(ctx, "status"), q: q(ctx, "q"), open: q(ctx, "open") === "1", limit: int(q(ctx, "limit")) ?? undefined, offset: int(q(ctx, "offset")) ?? undefined })) });
    }
    if (ctx.method === "POST") {
      const b = await readJson(ctx.request);
      const hotelId = hotelScope(ctx, p, b);
      await requireCaseRole(ctx, p, hotelId);
      if (b.kind !== "free" && partnerPayments.partnerPaymentsEnabled(ctx.env)) {
        const agency = await ctx.db.first(`SELECT 1 FROM hotels h JOIN partner_legal_entities le ON le.id=h.legal_entity_id
          WHERE h.id=? AND le.partner_type='agency'`, [hotelId]);
        if (agency && !(await partnerPayments.partnerCardStatus(ctx.db, ctx.env, hotelId)).registered) {
          throw bad("partner_card_required");
        }
      }
      let customerGroup:string|undefined;
      if(b.previousCase){
        const previous=await cases.caseForPartner(ctx.db,p,str(b.previousCase,100));
        if(previous.site_id!==hotelId) throw notFound();
        b.customerName=previous.customer_name;
        const contact=previous.customer_email?.trim().toLowerCase() || previous.customer_phone?.trim();
        customerGroup=previous.customer_group ?? JSON.stringify([previous.customer_name.normalize("NFKC").trim().toLowerCase(),contact || ""]);
        await ctx.db.run("UPDATE partner_cases SET customer_group=? WHERE id=? AND customer_group IS NULL", [customerGroup, previous.id]);
      }
      const r = await cases.createCase(ctx.db, { ...(b as unknown as cases.NewCaseInput), customerGroup, siteId: hotelId, userId: p.userId, by: p.email });
      const mails = await notifyCase(ctx.db, ctx.env, r.id, await publicOrigin(ctx), { kind: "created" });
      return json({ ok: true, ...r, mails });
    }
  }
  if (head === "cases" && sub) {
    const [, id, action] = path;
    if (p.demo && ctx.method === "GET" && !action) {
      hotelScope(ctx, p);
      const sample = demoCase(id);
      if (!sample) throw notFound();
      return json({ ok: true, ...sample });
    }
    const c = await cases.caseForPartner(ctx.db, p, id);
    await requireFeature(ctx.db, c.site_id, "cases");
    const origin = await publicOrigin(ctx);
    if (!action && ctx.method === "GET") return json({ ok: true, ...(await cases.caseDetail(ctx.db, id, "partner", origin)), cardAuthorizations: partnerPayments.partnerPaymentsEnabled(ctx.env) });
    if (action === "message" && ctx.method === "GET") return json({ ok: true, messages: await cases.caseMessages(ctx.db, id, "partner") });
    if(action==="guest-guide"&&ctx.method==="GET")return json({ok:true,...await guideSettings(ctx.db,id,origin)});
    if (ctx.method !== "POST") throw notFound();
    const b = await readJson(ctx.request);
    if(action==="guest-guide"){
      const outcome = await deliverTicket(ctx.db, ctx.env, id, origin, b, p.email);
      return json({ ok: true, ...await guideSettings(ctx.db, id, origin), outcome });
    }
    if (action === "pay-wholesale" || action === "refresh-authorization") {
      if (!c.agency_pays) throw forbidden();
      const quote = await cases.getQuote(ctx.db, str(b.quoteId, 100));
      if (quote.case_id !== id) throw notFound();
      if (action === "refresh-authorization" && quote.status === "paid") return json({ ok: true });
      if (quote.status !== "shared") throw notFound();
      if (action === "refresh-authorization") {
        const payment = await partnerPayments.refreshPartnerAuthorization(ctx.db, ctx.env, quote);
        if (payment) await notifyCase(ctx.db, ctx.env, payment.caseId, origin, payment.event);
        return json({ ok: true });
      }
      if (partnerPayments.usesPartnerAuthorization(ctx.env, c, quote)) {
        if (quote.pay_on_agreement && b.agreedAmountJpy !== quote.total_jpy) throw bad("quote_acceptance_required", "画面を再読み込みし、見積金額を確認してお支払いください");
        return json({ ok: true, ...await partnerPayments.openPartnerAuthorization(ctx.db, ctx.env, c, quote) });
      }
      if (!quote.stripe_session_id) throw new ApiError(503, "partner_payment_unavailable");
      if (!quote.share_token) throw notFound();
      const result = await cases.openQuoteCheckout(ctx.db, ctx.env, quote.share_token, origin, Date.now(), fetch, { caseId: id, email: p.email });
      if (!result.ok) throw bad(result.error);
      return json(result);
    }
    if (action === "read-messages") { await cases.markCaseMessagesRead(ctx.db, id, p.userId, b.messageId); return json({ ok: true }); }
    if (action === "update") { await cases.updateCase(ctx.db, id, { ...(b as Partial<cases.NewCaseInput>), by: p.email, actor: "partner" }); return json({ ok: true, ...(await cases.caseDetail(ctx.db, id, "partner", origin)) }); }
    if (action === "cancel") { await cases.setCaseStatus(ctx.db, id, { status: "cancelled", reason: b.reason, by: p.email, actor: "partner" }, Date.now(), ctx.env); return json({ ok: true, ...(await cases.caseDetail(ctx.db, id, "partner", origin)) }); }
    if (action === "message") {
      const attachment = b.attachment && typeof b.attachment === "object" ? b.attachment as { key: string; name: string; type: string; size: number } : null;
      await cases.addMessage(ctx.db, id, { visibility: b.visibility ?? "partner", authorKind: "partner", authorEmail: p.email, body: b.body, noReply:b.noReply===true, attachment });
      await notifyCase(ctx.db, ctx.env, id, origin, { kind: "message", from: "partner", body:str(b.body,4000), attachment:attachment?.name });
      return json({ ok: true, ...(await cases.caseDetail(ctx.db, id, "partner", origin)) });
    }
    if (action === "upload") return json({ ok: true, file: await cases.putCaseFile(isBucket(ctx.env.MEDIA) ? ctx.env.MEDIA : null, id, ctx.request) });
    throw notFound();
  }
  if (head === "case-file" && ctx.method === "GET") {
    // An attachment: the key names its case, and the message that carries it must be visible to a partner.
    const key = q(ctx, "key") ?? "";
    const m = await ctx.db.first<{ case_id: string; visibility: string }>(`SELECT case_id, visibility FROM case_messages WHERE attachment_key = ?`, [key]);
    if (!m || m.visibility === "internal" || !cases.isCaseFileKeyFor(key, m.case_id)) throw notFound();
    await cases.caseForPartner(ctx.db, p, m.case_id);
    const bucket = isBucket(ctx.env.MEDIA) ? ctx.env.MEDIA : null;
    if (!bucket) throw new ApiError(503, "media_unavailable");
    return await serveMedia(bucket, key, q(ctx, "download") === "1", cases.CASE_FILE_PREFIX);
  }
  void sub;
  throw notFound();
}

/** The booking relay needs the site's `cases` feature and one of the two relay roles (docs/PARTNER_PLATFORM_STAGE1.md 4.2). */
async function requireCaseRole(ctx: Ctx, p: Principal, hotelId: string) {
  await requireFeature(ctx.db, hotelId, "cases");
  if (!hasSiteRole(p, hotelId, ...CASE_ROLES)) throw forbidden();
}

async function qrResponse(text: string, format: string | undefined, name: string): Promise<Response> {
  const headers = { "cache-control": "private, no-store", "x-robots-tag": "noindex, nofollow" };
  if (format === "png") {
    const png = await qrPng(text, { scale: 12, margin: 4 });
    return new Response(png as BodyInit, { headers: { ...headers, "content-type": "image/png", "content-disposition": `attachment; filename="${name}.png"` } });
  }
  return new Response(qrSvg(text, { size: 1024 }), { headers: { ...headers, "content-type": "image/svg+xml; charset=utf-8", "content-disposition": format === "download" ? `attachment; filename="${name}.svg"` : "inline" } });
}

// ---- operations portal ------------------------------------------------------

async function requireOps(ctx: Ctx, ...roles: Role[]): Promise<Principal> {
  const p = await principalFromRequest(ctx.db, ctx.request, "ops");
  if (!p) throw new ApiError(401, "unauthenticated");
  if (await ctx.db.first(`SELECT user_id FROM ops_password_changes WHERE user_id=?`,[p.userId])) throw new ApiError(403,"password_change_required","初回パスワード変更が必要です。");
  if (!opsRole(p, ...roles)) throw forbidden();
  return p;
}
async function requireMaster(ctx: Ctx) {
  const p = await requireOps(ctx,"ops_admin");
  if(p.email!==OPS_MASTER_EMAIL) throw forbidden();
  return p;
}
const ADMIN: Role[] = ["ops_admin"];
const BOOKING: Role[] = ["ops_admin", "ops_booking"];
const FINANCE: Role[] = ["ops_admin", "ops_finance"];

async function opsApi(ctx: Ctx, path: string[]): Promise<Response> {
  const [head, id, action] = path;
  const get = ctx.method === "GET", post = ctx.method === "POST";
  if (head === "me" && get) {
    const p=await principalFromRequest(ctx.db,ctx.request,"ops");if(!p)throw new ApiError(401,"unauthenticated");
    const mustChangePassword=!!await ctx.db.first(`SELECT user_id FROM ops_password_changes WHERE user_id=?`,[p.userId]);
    return json({ok:true,user:{email:p.email,name:p.name},roles:p.memberships.map(m=>m.role),isMaster:p.email===OPS_MASTER_EMAIL,mustChangePassword});
  }
  if (head === "products" && (get || post)) {
    await requireOps(ctx,...BOOKING);
    const products = cases.experienceOptions().map(({slug,title})=>({slug,title}));
    if (!id && get) return json({products});
    if (!products.some(x=>x.slug===id)) throw notFound();
    if (post) {
      const rules = await readJson(ctx.request) as unknown as GuideRules;
      if (!validRules(rules)) throw bad("invalid_guide_rules","対応言語・手配元・料金を確認してください。");
      await ctx.db.run("INSERT INTO experience_guide_rules(slug,rules_json) VALUES(?,?) ON CONFLICT(slug) DO UPDATE SET rules_json=excluded.rules_json",[id,JSON.stringify(rules)]);
    }
    const row = await ctx.db.first<{rules_json:string}>("SELECT rules_json FROM experience_guide_rules WHERE slug=?",[id]);
    return json({title:products.find(x=>x.slug===id)?.title,rules:row ? JSON.parse(row.rules_json) : initialRules});
  }
  if (head === "support-name" && (get || post)) {
    const p = await requireOps(ctx, ...BOOKING);
    if (post) {
      const { name } = await readJson(ctx.request);
      if (typeof name !== "string" || name.trim().length > 40) throw bad("bad_support_name");
      await ctx.db.run("UPDATE users SET support_name=? WHERE id=?", [name.trim(), p.userId]);
    }
    return json(await ctx.db.first("SELECT COALESCE(support_name,'') AS name FROM users WHERE id=?", [p.userId]));
  }
  if (head === "business") {
    const p = await requireOps(ctx, ...FINANCE);
    if(get && id === "ledger-state")return json(await ledgerState(ctx.db,ctx.env));
    if(post && id === "ledger-sync"){await requireOps(ctx,...ADMIN);return json(await syncLedger(ctx.db,ctx.env));}
    if(post && id === "ledger-review")return json(await resolveLedgerReview(ctx.db,await readJson(ctx.request) as {sourceKey:unknown;hash:unknown;revision:unknown;action:unknown},p.email));
    if (get && id === "data") return json({ ...await business.allData(ctx.db,ctx.env), user: {name:p.name??p.email,email:p.email,owner:opsRole(p,...ADMIN)}, syncSources:syncSources(ctx.env) });
    if (get && id === "catalog") {
      const catalog=catalogFor("ja"), live=catalog.experiences.filter(e=>e.status==="live");
      const areas:Record<string,number>={},categories:Record<string,number>={};
      for(const e of live){areas[e.city]=(areas[e.city]??0)+1;categories[e.category]=(categories[e.category]??0)+1;}
      return json({count:live.length,preview:previewsFor("ja").experiences.length,unpublished:0,areas,categories,products:live.map(e=>({id:e.slug,name:e.title,provider:productProvider(e.slug),area:catalog.cities.find(c=>c.slug===e.city)?.title??e.city,url:e.slug==='mt-fuji-golf-day'?'/en/golf-tours/':`/en/${e.city}/${e.slug}/`})),stale:false,updatedAt:new Date().toISOString(),note:"本番の公開カタログ。翻訳・日程違いは重複除外。",source:"https://kamehame-japan.com/en/"});
    }
    if(post && id === "record") {
      const b=await readJson(ctx.request,500000);
      if(b.kind!=="booking" && b.kind!=="master") throw bad("invalid_kind");
      return json({ok:true,...await business.saveRecord(ctx.db,b.kind,b.payload,b.revision,p.email)});
    }
    if(post && id === "import") {await requireOps(ctx,...ADMIN);return json({ok:true,...await business.importData(ctx.db,await readJson(ctx.request,2000000),p.email)});}
    if(post && id === "sync") {await requireOps(ctx,...ADMIN);return json(await syncBusiness(ctx.db,ctx.env,await readJson(ctx.request),p.email));}
    throw notFound();
  }
  if (head === "golf-courses") {
    // Display names for the courses on the shared-bus schedule (docs/GOLFPAQ_BUS_TOURS.md).
    if (get) {
      await requireOps(ctx);
      const snapshot = await readGolfpaqSnapshot(ctx.env.READY_STATE);
      const counts = new Map<string, number>();
      for (const t of snapshot?.tours ?? []) counts.set(t.course, (counts.get(t.course) ?? 0) + 1);
      return json({ ok: true, courses: await courseList(ctx.db, [...counts].map(([name, tours]) => ({ name, tours })), await loadAutoNames(ctx.env.READY_STATE)), updatedAt: snapshot?.updatedAt ?? null });
    }
    if (post) {
      const p = await requireOps(ctx, ...BOOKING);
      const b = await readJson(ctx.request);
      try { await saveCourse(ctx.db, { name: b.name, name_en: b.name_en, name_ja: b.name_ja, name_es: b.name_es, name_fr: b.name_fr, name_zh_tw: b.name_zh_tw, area: b.area, note: b.note, pricing: b.pricing, by: p.email }); }
      catch (e) { throw bad(e instanceof Error ? e.message : "bad_request"); }
      return json({ ok: true });
    }
  }
  if (head === "reviews" && get) {
    // Guest reviews with photos and videos, as kept beside the files in the MEDIA bucket (lib/review-media.ts).
    await requireOps(ctx);
    const bucket = isBucket(ctx.env.MEDIA) ? ctx.env.MEDIA : null;
    return json({ ok: true, configured: !!bucket, rows: bucket ? await listReviewSubmissions(bucket) : [] });
  }
  if (head === "media" && get) {
    await requireOps(ctx);
    const bucket = isBucket(ctx.env.MEDIA) ? ctx.env.MEDIA : null;
    if (!bucket) throw new ApiError(503, "media_unavailable");
    return await serveMedia(bucket, q(ctx, "key") ?? "", q(ctx, "download") === "1");
  }
  if (head === "settlement") {
    // Stage 4 (lib/portal/settlement.ts): the quarter close and the statements.
    if (get) { await requireOps(ctx); return json({ ok: true, ...(await settle.opsSettlementOverview(ctx.db)) }); }
    if (id === "close" && post) { const p = await requireOps(ctx, ...FINANCE); const b = await readJson(ctx.request); return json({ ok: true, ...(await settle.closeQuarter(ctx.db, { period: b.period, by: p.email })) }); }
  }
  if (head === "statements" && id) {
    if (!action && get) { await requireOps(ctx); return json({ ok: true, ...(await settle.statementDetail(ctx.db, id)) }); }
    if (action === "csv" && get) { await requireOps(ctx); const d = await settle.statementDetail(ctx.db, id); return csvResponse(settle.statementCsv(d), `kamehame-statement-${d.statement.period}-v${d.statement.version}.csv`); }
    if (action === "issue" && post) {
      const p = await requireOps(ctx, ...FINANCE);
      const s = await settle.issueStatement(ctx.db, id, p.email);
      const { emails, entityName } = await billingRecipients(ctx, s.profile_id, true);
      const origin = await publicOrigin(ctx);
      const mails = await Promise.all(emails.map(({ to, lang }) => sendPortalMail(ctx.env, { to, ...statementIssuedMail({ entityName, period: s.period, grossJpy: s.gross_jpy, transferJpy: s.transfer_jpy, carriedOutJpy: s.carried_out_jpy, payDate: s.pay_date_jst, deadline: s.dispute_deadline_jst, url: `${origin}/partner/settlement/${s.id}/`, lang }) })));
      return json({ ok: true, statement: s, notified: emails.length, mails });
    }
    if (action === "void" && post) { const p = await requireOps(ctx, ...FINANCE); const b = await readJson(ctx.request); await settle.voidStatement(ctx.db, id, { reason: b.reason, by: p.email }); return json({ ok: true }); }
  }
  if (head === "disputes" && id && action === "resolve" && post) {
    const p = await requireOps(ctx, ...FINANCE); const b = await readJson(ctx.request);
    const d = await ctx.db.first<{ statement_id: string }>(`SELECT statement_id FROM statement_disputes WHERE id = ?`, [id]);
    if (!d) throw notFound();
    await settle.resolveDispute(ctx.db, id, { outcome: b.outcome, resolution: b.resolution, by: p.email });
    const s = await settle.getStatement(ctx.db, d.statement_id);
    const { emails, entityName } = await billingRecipients(ctx, s.profile_id);
    const origin = await publicOrigin(ctx);
    const mails = await Promise.all(emails.map(({ to, lang }) => sendPortalMail(ctx.env, { to, ...disputeResolvedMail({ entityName, period: s.period, outcome: b.outcome === "upheld" ? "upheld" : "rejected", resolution: str(b.resolution, 1000), url: `${origin}/partner/settlement/${s.id}/`, lang }) })));
    return json({ ok: true, mails });
  }
  if (head === "payouts") {
    if (!id && get) { await requireOps(ctx, ...FINANCE); return json({ ok: true, batches: await settle.payoutBatches(ctx.db) }); }
    if (!id && post) { const p = await requireOps(ctx, ...FINANCE); const b = await readJson(ctx.request); return json({ ok: true, ...(await settle.createPayoutBatch(ctx.db, { payDate: b.payDate, by: p.email })) }); }
    if (id && !action && get) { await requireOps(ctx, ...FINANCE); return json({ ok: true, ...(await settle.payoutBatchDetail(ctx.db, id)) }); }
    if (id && action === "csv" && get) { const p = await requireOps(ctx, ...FINANCE); return csvResponse(await settle.payoutCsv(ctx.db, id, p.email), `kamehame-payouts-${id}.csv`); }
  }
  if (head === "payout-items" && id && action === "record" && post) {
    const p = await requireOps(ctx, ...FINANCE); const b = await readJson(ctx.request);
    await settle.recordPayout(ctx.db, id, { status: b.status, reference: b.reference, paidAt: b.paidAt, note: b.note, by: p.email });
    let mails: string[] = [];
    if (b.status === "paid") {
      const po = await ctx.db.first<{ profile_id: string; statement_ids_json: string; transfer_jpy: number; paid_at: string | null; reference: string | null }>(`SELECT profile_id, statement_ids_json, transfer_jpy, paid_at, reference FROM payouts WHERE id = ?`, [id]);
      if (po) {
        const ids = JSON.parse(po.statement_ids_json) as string[];
        const periods = (await ctx.db.all<{ period: string }>(`SELECT period FROM statements WHERE id IN (${ids.map(() => "?").join(",")}) ORDER BY period`, ids)).map((r) => r.period);
        const { emails, entityName } = await billingRecipients(ctx, po.profile_id);
        const origin = await publicOrigin(ctx);
        mails = await Promise.all(emails.map(({ to, lang }) => sendPortalMail(ctx.env, { to, ...payoutPaidMail({ entityName, periods, transferJpy: po.transfer_jpy, paidAt: po.paid_at ?? jstDate(), reference: po.reference, url: `${origin}/partner/settlement/`, lang }) })));
      }
    }
    return json({ ok: true, mails });
  }
  if (head === "case-options" && get) { await requireOps(ctx); return json({ ok: true, experiences: cases.opsExperienceOptions(), statuses: cases.MANUAL_CASE_STATUSES.map((s) => ({ value: s, label: cases.CASE_STATUS_JA[s] })) }); }
  if (head === "cases") {
    // The booking relay (lib/portal/cases.ts): every partner's cases, the quotes and the customer's page.
    if (!id && get) { await requireOps(ctx); return json({ ok: true, counts: await cases.opsCaseCounts(ctx.db), ...(await cases.listCases(ctx.db, { siteIds: q(ctx, "site") ? [q(ctx, "site")!] : undefined, status: q(ctx, "status"), q: q(ctx, "q"), open: q(ctx, "open") === "1", limit: int(q(ctx, "limit")) ?? undefined, offset: int(q(ctx, "offset")) ?? undefined })) }); }
    if (id && !action && get) { await requireOps(ctx); const origin = await publicOrigin(ctx); return json({ ok: true, ...(await cases.caseDetail(ctx.db, id, "ops", origin)) }); }
    if (id && action === "message" && get) { await requireOps(ctx); await cases.getCase(ctx.db, id); return json({ ok: true, messages: await cases.caseMessages(ctx.db, id, "ops") }); }
    if(id&&action==="guest-guide"&&get){await requireOps(ctx);return json({ok:true,...await guideSettings(ctx.db,id,await publicOrigin(ctx))});}
    if (id && action && post) {
      // Money is a finance action; everything else on a case is booking operations.
      const p = await requireOps(ctx, ...(action === "payment" ? FINANCE : BOOKING));
      const origin = await publicOrigin(ctx);
      const detail = () => cases.caseDetail(ctx.db, id, "ops", origin);
      if (action === "upload") return json({ ok: true, file: await cases.putCaseFile(isBucket(ctx.env.MEDIA) ? ctx.env.MEDIA : null, id, ctx.request) });
      const b = await readJson(ctx.request);
      switch (action) {
        case "guest-guide": {
          await saveGuide(ctx.db, id, b);
          return json({ ok: true, ...await guideSettings(ctx.db, id, origin) });
        }
        case "update": await cases.updateCase(ctx.db, id, { ...(b as Partial<cases.NewCaseInput>), assignedOps: b.assignedOps, by: p.email, actor: "ops" }); return json({ ok: true, ...(await detail()) });
        case "status": await cases.setCaseStatus(ctx.db, id, { status: b.status, reason: b.reason, by: p.email, actor: "ops" }, Date.now(), ctx.env); return json({ ok: true, ...(await detail()) });
        case "quote": { const r = await cases.createQuote(ctx.db, id, { ...(b as unknown as cases.QuoteInput), by: p.email }); return json({ ok: true, ...r, ...(await detail()) }); }
        case "message": {
          const attachment = b.attachment && typeof b.attachment === "object" ? b.attachment as { key: string; name: string; type: string; size: number } : null;
          await cases.addMessage(ctx.db, id, { visibility: b.visibility ?? "partner", authorKind: "ops", authorEmail: p.email, body: b.body, attachment });
          const mails = str(b.visibility, 10) === "internal" ? [] : await notifyCase(ctx.db, ctx.env, id, origin, { kind: "message", from: "ops", body:str(b.body,4000), attachment:attachment?.name });
          return json({ ok: true, mails, ...(await detail()) });
        }
        case "payment": { const r = await cases.recordExternalPayment(ctx.db, id, { amountJpy: b.amountJpy, occurredAt: b.occurredAt, reference: b.reference, reason: b.reason, by: p.email }); const d = await detail(); const q0 = d.quotes.find((x) => x.id === r?.quoteId); const mails = r ? await notifyCase(ctx.db, ctx.env, id, origin, { kind: "paid", totalJpy: q0?.totalJpy ?? 0 }) : []; return json({ ok: true, mails, ...d }); }
        case "confirm": {
          const c = await cases.getCase(ctx.db, id);
          if (c.status === "confirmed" && await ctx.db.first(`SELECT 1 FROM partner_card_authorizations a
            JOIN case_quotes q ON q.id=a.quote_id WHERE q.case_id=? AND a.status='succeeded'`, [id])) {
            return json({ ok: true, mails: [], ...(await detail()) });
          }
          if (cases.CLOSED_CASE_STATUSES.includes(c.status)) throw bad("case_closed");
          const quote = c.agency_pays ? await ctx.db.first<cases.QuoteRow>(
            "SELECT * FROM case_quotes WHERE case_id=? AND status='shared' ORDER BY version DESC LIMIT 1", [id]) : null;
          if (b.quoteId && b.quoteId !== quote?.id) throw bad("confirmation_changed", "見積もりが変更されました。案件を開き直してください");
          if (b.quoteId && (b.date !== c.preferred_date || b.time !== c.time_pref || b.guests !== c.guests)) {
            throw bad("confirmation_changed", "日時または人数が変更されました。案件を開き直してください");
          }
          const hasAuthorization = quote && await ctx.db.first("SELECT 1 FROM partner_card_authorizations WHERE quote_id=?", [quote.id]);
          if (c.agency_pays && !quote && c.status !== "paid" && await ctx.db.first(
            `SELECT 1 FROM case_quotes WHERE case_id=? AND payment_mode='stripe' AND total_jpy>0 AND shared_at IS NOT NULL
              AND stripe_session_id IS NULL`, [id])) {
            throw bad("partner_authorization_required", "有効な見積もりとカード与信が必要です");
          }
          if (c.agency_pays && quote?.payment_mode === "stripe" && quote.stripe_session_id && !hasAuthorization) {
            throw bad("partner_payment_required", "カード決済の完了を確認してから予約を確定してください");
          }
          if (quote?.pay_on_agreement) throw bad("partner_payment_required", "代理店のお支払いをお待ちください");
          const prepaid = await ctx.db.first<{ payment_status: string }>(
            "SELECT r.payment_status FROM case_quotes q JOIN partner_cases c ON c.id=q.case_id JOIN reservations r ON r.id=c.reservation_id WHERE q.case_id=? AND q.pay_on_agreement=1 AND q.status='paid'", [id]);
          if (prepaid && prepaid.payment_status !== "paid") throw bad("partner_payment_required", "返金・支払状況を確認してください");
          let send = c.status !== "confirmed";
          if (quote && (hasAuthorization || (quote.payment_mode === "stripe" && !quote.stripe_session_id))) {
            if (b.quoteId !== quote.id || !c.preferred_date || !/^([01]\d|2[0-3]):[0-5]\d$/.test(c.time_pref ?? "") || !c.guests) {
              throw bad("confirmation_details_required", "実施日・開始時刻・人数と請求額を確認してから確定してください");
            }
            if (!partnerPayments.partnerPaymentsEnabled(ctx.env)) throw new ApiError(503, "partner_payment_unavailable");
            send = !!await partnerPayments.capturePartnerAuthorization(ctx.db, ctx.env, quote, b.note, p.email);
          } else {
            await cases.confirmCase(ctx.db, id, { note: b.note, by: p.email });
          }
          const mails = send ? await notifyCase(ctx.db, ctx.env, id, origin, { kind: "confirmed" }) : [];
          return json({ ok: true, mails, ...(await detail()) });
        }
      }
    }
  }
  if (head === "quotes" && id && action && post) {
    const p = await requireOps(ctx, ...BOOKING);
    const b = await readJson(ctx.request);
    const q0 = await cases.getQuote(ctx.db, id);
    const origin = await publicOrigin(ctx);
    if (action === "share") {
      const r = await cases.shareQuote(ctx.db, ctx.env, id, { by: p.email });
      const d = await cases.caseDetail(ctx.db, q0.case_id, "ops", origin);
      const shared = d.quotes.find((x) => x.id === id)!;
      const mails = await notifyCase(ctx.db, ctx.env, q0.case_id, origin, { kind: "quote_shared", totalJpy: shared.totalJpy, validUntil: shared.validUntil, paymentModeJa: shared.paymentModeJa, paymentModeEn: cases.PAYMENT_MODE_EN[shared.paymentMode], shareUrl: shared.shareUrl ?? "", toCustomer: !d.case.agency_pays && b.notifyCustomer === true });
      return json({ ok: true, ...r, shareUrl: shared.shareUrl, mails, ...d });
    }
    if (action === "void") { const r = await cases.voidQuote(ctx.db, ctx.env, id, { reason: b.reason, by: p.email }); return json({ ok: true, ...r, ...(await cases.caseDetail(ctx.db, q0.case_id, "ops", origin)) }); }
  }
  if (head === "case-file" && get) {
    await requireOps(ctx);
    const key = q(ctx, "key") ?? "";
    const m = await ctx.db.first<{ case_id: string }>(`SELECT case_id FROM case_messages WHERE attachment_key = ?`, [key]);
    if (!m || !cases.isCaseFileKeyFor(key, m.case_id)) throw notFound();
    const bucket = isBucket(ctx.env.MEDIA) ? ctx.env.MEDIA : null;
    if (!bucket) throw new ApiError(503, "media_unavailable");
    return await serveMedia(bucket, key, q(ctx, "download") === "1", cases.CASE_FILE_PREFIX);
  }
  if (head === "popular") {
    // The home page's "Popular right now" order (lib/popular.ts).
    const popularOpts = { bus: golfpaqVisible(ctx.env as { KH_ENV?: string; GOLFPAQ_LIVE?: string }) };
    if (get) { await requireOps(ctx); return json({ ok: true, ...(await popularOverview(ctx.db, new Date(), popularOpts)) }); }
    if (post) {
      const p = await requireOps(ctx, ...BOOKING);
      const b = await readJson(ctx.request);
      try { await savePopularSetting(ctx.db, { mode: b.mode, slugs: b.slugs, by: p.email }, popularOpts); } catch (e) { throw bad(e instanceof Error ? e.message : "bad_request"); }
      return json({ ok: true, ...(await popularOverview(ctx.db, new Date(), popularOpts)) });
    }
  }
  if (head === "bus-tours") {
    // Shared-bus golf tour enquiries (docs/GOLFPAQ_BUS_TOURS.md): list, detail, status, note, partner re-send.
    if (!id && get) { await requireOps(ctx); return json({ ok: true, ...(await busEnquiryList(ctx.db, { status: q(ctx, "status"), q: q(ctx, "q"), limit: int(q(ctx, "limit")) ?? undefined, offset: int(q(ctx, "offset")) ?? undefined })) }); }
    if (id && !action && get) { await requireOps(ctx); return json({ ok: true, ...(await busEnquiryDetail(ctx.db, id)) }); }
    if (id && action && post) {
      const p = await requireOps(ctx, ...BOOKING);
      const b = await readJson(ctx.request);
      if (action === "status") await busEnquirySetStatus(ctx.db, id, { status: b.status, reason: b.reason, by: p.email });
      else if (action === "note") await busEnquirySetNote(ctx.db, id, { note: b.note, by: p.email });
      else if (action === "resend-partner") await busEnquiryResendPartner(ctx.db, ctx.env, id, p.email);
      else throw notFound();
      return json({ ok: true, ...(await busEnquiryDetail(ctx.db, id)) });
    }
  }
  if (head === "overview" && get) { await requireOps(ctx); return json({ ok: true, ...(await ops.overview(ctx.db)) }); }
  if (head === "exceptions" && get) { await requireOps(ctx); return json({ ok: true, ...(await ops.exceptions(ctx.db)) }); }
  if (head === "audit" && get) { await requireOps(ctx); return json({ ok: true, rows: await ops.auditList(ctx.db, { limit: int(q(ctx, "limit")) ?? undefined, offset: int(q(ctx, "offset")) ?? undefined, targetType: q(ctx, "type"), q: q(ctx, "q") }) }); }
  if (head === "export.csv" && get) {
    await requireOps(ctx, ...FINANCE);
    const from = isoDate(q(ctx, "from")), to = isoDate(q(ctx, "to"));
    if (!from || !to || from > to) throw bad("bad_period");
    const csv = await ops.exportCsv(ctx.db, { from, to, basis: q(ctx, "basis") });
    return new Response(csv, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="kamehame-referrals-${from}-${to}.csv"`, "cache-control": "private, no-store", "x-robots-tag": "noindex, nofollow" } });
  }
  if (head === "settings") {
    if (get) { await requireOps(ctx); return json({ ok: true, settings: await ops.settingsGet(ctx.db) }); }
    if (post) { const p = await requireOps(ctx, ...ADMIN); await ops.settingsSet(ctx.db, { values: (await readJson(ctx.request)).values, by: p.email }); return json({ ok: true, settings: await ops.settingsGet(ctx.db) }); }
  }
  if (head === "partners" && get) { await requireOps(ctx); return json({ ok: true, ...(await ops.partnerList(ctx.db)) }); }
  if (head === "legal-entities" && post) {
    const p = await requireOps(ctx, ...BOOKING); const b = await readJson(ctx.request);
    if (id) { await ops.updateLegalEntity(ctx.db, id, { name: b.name, address: b.address, partnerType: b.partnerType, entityKind: b.entityKind, contactEmail: b.contactEmail, registrationStatus: b.registrationStatus, registrationNumber: b.registrationNumber, by: p.email }); return json({ ok: true }); }
    return json({ ok: true, ...(await ops.createLegalEntity(ctx.db, { name: b.name, address: b.address, registrationNumber: b.registrationNumber, partnerType: b.partnerType, entityKind: b.entityKind, contactEmail: b.contactEmail, representativeName: b.representativeName, loginEmail: b.loginEmail, statementEmail: b.statementEmail, withSite: b.withSite === true, features: b.features, by: p.email })) });
  }
  if (head === "bank" && get && id) {
    await requireOps(ctx,...FINANCE);
    return json({ok:true,bank:await readBank(ctx.db,id,ctx.env.PORTAL_BANK_KEY)});
  }
  if (head === "profiles" && post) { const p = await requireOps(ctx, ...FINANCE); const b = await readJson(ctx.request); return json({ ok: true, ...(await ops.createProfile(ctx.db, { legalEntityId: b.legalEntityId, name: b.name, hotelIds: b.hotelIds, validFrom: b.validFrom, by: p.email })) }); }
  if (head === "hotels") {
    if (!id && post) { const p = await requireOps(ctx, ...BOOKING); const b = await readJson(ctx.request); return json({ ok: true, ...(await ops.createHotel(ctx.db, { legalEntityId: b.legalEntityId, name: b.name, publicId: b.publicId, siteKind: b.siteKind, features: b.features, withProfile: b.withProfile !== false, by: p.email })) }); }
    if (id && !action && get) { await requireOps(ctx); const d = await ops.hotelDetail(ctx.db, id); const origin = await publicOrigin(ctx); return json({ ok: true, ...d, links: d.links.map((l) => ({ ...l, url: publicLinkUrl(origin, l.token) })) }); }
    if (id && !action && post) { const p = await requireOps(ctx, ...BOOKING); const b = await readJson(ctx.request); await ops.updateHotel(ctx.db, id, { status: b.status, brochureUrl: b.brochureUrl, notes: b.notes, name: b.name, siteKind: b.siteKind, features: b.features, reason: b.reason, by: p.email }); return json({ ok: true }); }
    if (id && action === "members" && post) {
      const p = await requireOps(ctx, ...ADMIN);
      const b = await readJson(ctx.request);
      const role = str(b.role, 20) as Role;
      if (!HOTEL_ROLES.includes(role)) throw bad("bad_role");
      const h = await ctx.db.first<{ name: string; status: string }>(`SELECT name,status FROM hotels WHERE id = ?`, [id]);
      if (!h) throw notFound();
      if (h.status !== "active") throw bad("site_inactive");
      const email = normalizeEmail(b.email);
      if (!validEmail(email) || email === DEMO_EMAIL) throw bad("invalid_email");
      if (CASE_ROLES.includes(role)) await requireFeature(ctx.db, id, "cases");
      const r = await inviteMember(ctx.db, ctx.env, { email, name: b.name, role, scopeType: "hotel", scopeId: id, by: p.email, loginOrigin: await publicOrigin(ctx), scopeLabel: h.name, lang: b.lang });
      return json({ ok: true, ...r });
    }
    if (id && action === "links" && post) {
      const p = await requireOps(ctx, ...BOOKING);
      const b = await readJson(ctx.request);
      const medium = str(b.medium, 20) as Medium;
      if (!MEDIUMS.includes(medium)) throw bad("bad_medium");
      await requireFeature(ctx.db, id, "refer");
      const link = await createLink(ctx.db, { hotelId: id, experienceSlug: str(b.experience, 80) || null, medium, kind: b.kind === "url" ? "url" : "qr", label: str(b.label, 120) || null, by: p.email });
      return json({ ok: true, link: { ...link, url: publicLinkUrl(await publicOrigin(ctx), link.token) } });
    }
  }
  if (head === "members" && id && action === "revoke" && post) {
    const p = await requireOps(ctx,...ADMIN);
    const target=await ctx.db.first<{email:string;scope_type:string}>(`SELECT u.email,m.scope_type FROM memberships m JOIN users u ON u.id=m.user_id WHERE m.id=?`,[id]);
    if(target?.scope_type==='ops') {await requireMaster(ctx);if(target.email===OPS_MASTER_EMAIL)throw forbidden();}
    return json({ok:await revokeMembership(ctx.db,id,p.email)});
  }
  if (head === "users" && id && action === "disable" && post) {
    const p=await requireMaster(ctx);
    const target=await ctx.db.first<{email:string}>(`SELECT email FROM users WHERE id=?`,[id]);
    if(target?.email===OPS_MASTER_EMAIL)throw forbidden();
    await disableUser(ctx.db,id,p.email);return json({ok:true});
  }
  if (head === "ops-members") {
    const p=await requireMaster(ctx);
    if (get) return json({ok:true,members:await ctx.db.all(`SELECT m.id AS membership_id,u.id AS user_id,u.email,u.name,m.role,u.status,u.last_login_at,f.expires_at AS temporary_expires_at FROM memberships m JOIN users u ON u.id=m.user_id LEFT JOIN ops_password_changes f ON f.user_id=u.id WHERE m.scope_type='ops' AND m.revoked_at IS NULL ORDER BY u.email`)});
    if (post) {
      const b=await readJson(ctx.request),role=str(b.role,20) as Role;
      if(!OPS_ROLES.includes(role))throw bad("bad_role");
      if(typeof b.email!=='string'||b.email.trim().toLowerCase()===OPS_MASTER_EMAIL)throw forbidden();
      const r=await inviteMember(ctx.db,ctx.env,{email:b.email,name:b.name,role,scopeType:"ops",scopeId:null,by:p.email,loginOrigin:await publicOrigin(ctx),scopeLabel:"運営",skipMail:true});
      return json({ok:true,...r,...await provisionPassword(ctx.db,r.userId)});
    }
  }
  if (head === "links" && id && post) { const p = await requireOps(ctx, ...BOOKING); const b = await readJson(ctx.request); const s = str(b.status, 10); if (!["active", "paused", "retired"].includes(s)) throw bad("bad_status"); return json({ ok: await setLinkStatus(ctx.db, id, s as "active" | "paused" | "retired", p.email) }); }
  if (head === "qr" && get) {
    await requireOps(ctx);
    const link = await ctx.db.first<{ id: string; token: string }>(`SELECT id, token FROM referral_links WHERE id = ?`, [q(ctx, "link") ?? ""]);
    if (!link) throw notFound();
    return qrResponse(publicLinkUrl(await publicOrigin(ctx), link.token), q(ctx, "format"), `kamehame-${link.id}`);
  }
  if (head === "commission-rates" && post) {
    const p = await requireOps(ctx, ...FINANCE); const b = await readJson(ctx.request);
    return json({ ok: true, ...(await ops.createCommissionRate(ctx.db, { legalEntityId: b.legalEntityId, rateBp: b.rateBp, validFrom: b.validFrom, by: p.email })) });
  }
  if (head === "policies") {
    if (get) { await requireOps(ctx); return json({ ok: true, ...(await ops.policyList(ctx.db)) }); }
    if (post) { const p = await requireOps(ctx, ...FINANCE); const b = await readJson(ctx.request); return json({ ok: true, ...(await ops.createPolicy(ctx.db, { experienceSlug: b.experienceSlug, rateBp: b.rateBp, taxRateBp: b.taxRateBp, unitPriceExclTax: b.unitPriceExclTax, referenceAvg: b.referenceAvg, referenceNote: b.referenceNote, enabled: b.enabled, validFrom: b.validFrom, by: p.email })) }); }
  }
  if (head === "reservations") {
    if (!id && get) { await requireOps(ctx); return json({ ok: true, rows: await ops.reservationList(ctx.db, { from: isoDate(q(ctx, "from")) ?? undefined, to: isoDate(q(ctx, "to")) ?? undefined, hotel: q(ctx, "hotel"), status: q(ctx, "status"), q: q(ctx, "q"), limit: int(q(ctx, "limit")) ?? undefined, offset: int(q(ctx, "offset")) ?? undefined }) }); }
    if (id && !action && get) { await requireOps(ctx); return json({ ok: true, ...(await ops.reservationDetail(ctx.db, id)) }); }
    if (id && post) {
      const b = await readJson(ctx.request);
      switch (action) {
        case "attendance":
        case "outcome": {
          const p = await requireOps(ctx, ...BOOKING);
          const linked = await ctx.db.first<{ id: string; status: string }>(`SELECT c.id,c.status FROM partner_cases c
            JOIN reservations r ON r.id=c.reservation_id WHERE r.id=? AND c.agency_pays=1 AND r.payment_status='unpaid'
            AND EXISTS (SELECT 1 FROM case_quotes q WHERE q.case_id=c.id AND q.payment_mode='stripe' AND q.shared_at IS NOT NULL
              AND (q.stripe_session_id IS NULL OR EXISTS (SELECT 1 FROM partner_card_authorizations a WHERE a.quote_id=q.id)))`, [id]);
          if (linked && action === "outcome" && b.outcome === "cancelled") {
            await cases.setCaseStatus(ctx.db, linked.id, { status: "cancelled", reason: b.reason, by: p.email, actor: "ops" }, Date.now(), ctx.env);
          } else if (linked && (action === "attendance" || b.outcome === "confirmed" || b.outcome === "no_show")) {
            throw bad("partner_authorization_required", "パートナー案件でカード与信と予約確定を処理してください");
          } else if (action === "attendance") {
            await ops.markAttendance(ctx.db, id, { performedAt: b.performedAt, note: b.note, by: p.email });
          } else {
            await ops.setOutcome(ctx.db, id, { outcome: b.outcome, reason: b.reason, by: p.email });
          }
          return json({ ok: true, ...await ops.reservationDetail(ctx.db, id) });
        }
        case "referral": { const p = await requireOps(ctx, ...BOOKING); return json({ ok: true, ...(await ops.correctReferral(ctx.db, id, { hotelId: b.hotelId, reason: b.reason, by: p.email })) }); }
        case "lines":
        case "payment": {
          const p = await requireOps(ctx, ...FINANCE);
          const authorization = await ctx.db.first(`SELECT 1 FROM partner_card_authorizations a
            JOIN case_quotes q ON q.id=a.quote_id WHERE a.reservation_id=? AND q.status='shared'`, [id]);
          if (authorization) throw bad("partner_payment_pending", "カード決済の明細と状態はパートナー案件で管理してください");
          if (action === "lines") return json({ ok: true, ...(await ops.setLines(ctx.db, id, { lines: b.lines, reason: b.reason, by: p.email })) });
          return json({ ok: true, ...(await ops.recordManualPayment(ctx.db, id, { amountJpy: b.amountJpy, occurredAt: b.occurredAt, reference: b.reference, reason: b.reason, by: p.email })) });
        }
        case "refund-allocation": { const p = await requireOps(ctx, ...FINANCE); return json({ ok: true, ...(await ops.allocateRefundManually(ctx.db, id, { refundId: b.refundId, allocations: b.allocations, reason: b.reason, by: p.email })) }); }
      }
    }
  }
  throw notFound();
}
