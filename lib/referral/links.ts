/** Referral links: the `/r/<token>` arrival, the session cookie and bot classing.
 *
 *  A hotel's QR code or link points at https://kamehame-japan.com/r/<token>.
 *  The Worker resolves the token here, records the arrival, gives a human
 *  visitor a `kh_ref` session cookie and redirects to the link's own page on
 *  this site. The cookie holds only a random session id: every later use looks
 *  the session up again, so the browser cannot claim a hotel it was not sent
 *  by. Nothing about the visitor (IP, user agent, fingerprint) is stored. */
import { nowIso, randomId, type SqlDb } from "./db";
import { visitorWindow, VISITOR_COOKIE } from "./visitors";

export const REFERRAL_COOKIE = "kh_ref";
export const REFERRAL_TTL_DAYS = 30;
export const REFERRAL_TTL_MS = REFERRAL_TTL_DAYS * 86400000;
export const REFERRAL_PATH = /^\/r\/([A-Za-z0-9_-]{16,64})\/?$/;
/** Where a link may send people: a page of this site, in one of its languages. */
export const ALLOWED_TARGET = /^\/(en|es|ja|fr|zh-tw|ko)(\/[a-z0-9-]+)*\/?$/;
const DEFAULT_TARGET = "/en/";

export type UaClass = "human" | "bot" | "preview" | "test";

const BOT_UA = /bot|crawl|spider|slurp|headlesschrome|lighthouse|pingdom|uptime|monitor|curl\/|wget\/|python-requests|go-http-client|java\/|okhttp/i;
const PREVIEW_UA = /facebookexternalhit|facebot|twitterbot|slackbot|slack-imgproxy|discordbot|telegrambot|whatsapp|line\/|linespider|skypeuripreview|applebot|google-inspectiontool|preview|embedly|iframely|bitlybot|linkedinbot|pinterest/i;

/** How an arrival is classed for counting. `test` is the operator's own check
 *  (`?kh_test=1`), kept but excluded like bots and link previews. */
export function classifyUserAgent(ua: string | null | undefined, testFlag = false): UaClass {
  if (testFlag) return "test";
  const s = ua ?? "";
  if (!s) return "bot";
  if (PREVIEW_UA.test(s)) return "preview";
  if (BOT_UA.test(s)) return "bot";
  return "human";
}

export function readCookie(header: string | null | undefined, name: string): string | undefined {
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const i = part.indexOf("=");
    if (i < 0) continue;
    if (part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim());
  }
  return undefined;
}

/** The Set-Cookie value for a referral session (or its removal with an empty id). */
export function referralCookie(sessionId: string, secure = true): string {
  const attrs = ["Path=/", "HttpOnly", "SameSite=Lax", secure ? "Secure" : ""].filter(Boolean).join("; ");
  return sessionId
    ? `${REFERRAL_COOKIE}=${encodeURIComponent(sessionId)}; Max-Age=${REFERRAL_TTL_DAYS * 86400}; ${attrs}`
    : `${REFERRAL_COOKIE}=; Max-Age=0; ${attrs}`;
}

/** Two arrivals within this window, through the same link, count as one visit (要件 12). */
export const VISIT_WINDOW_MS = 30 * 60000;

/** `features_json` of a site: link referral is on unless the JSON says otherwise. */
export function referFeatureOn(json: string | null | undefined): boolean {
  if (!json) return true;
  try { const v = JSON.parse(json) as { refer?: unknown }; return !("refer" in v) || v.refer === true; } catch { return true; }
}

export interface ArrivalInput { token: string; userAgent?: string | null; test?: boolean; now?: number; secure?: boolean; /** The request's Cookie header, to recognise a repeat scan. */ cookie?: string | null }
export interface ArrivalResult { redirect: string; setCookie?: string; visitorCookie?: string; recorded: boolean; uaClass: UaClass; linkId?: string }

interface LinkRow { id: string; hotel_id: string | null; chain_profile_id: string | null; target_path: string; medium: string; status: string; hotel_status: string | null; hotel_features: string | null }

/** Resolve a token, record the arrival and decide the redirect. A missing
 *  token, a retired link or an ended partnership still sends the visitor to the
 *  site (never an error page), just without a referral session (要件 5.4). */
export async function handleReferralArrival(db: SqlDb, input: ArrivalInput): Promise<ArrivalResult> {
  const now = input.now ?? Date.now();
  const uaClass = classifyUserAgent(input.userAgent, input.test);
  const link = await db.first<LinkRow>(
    `SELECT l.id, l.hotel_id, l.chain_profile_id, l.target_path, l.medium, l.status, h.status AS hotel_status, h.features_json AS hotel_features
       FROM referral_links l LEFT JOIN hotels h ON h.id = l.hotel_id WHERE l.token = ?`, [input.token]);
  if (!link) return { redirect: DEFAULT_TARGET, recorded: false, uaClass };
  const target = ALLOWED_TARGET.test(link.target_path) ? link.target_path : DEFAULT_TARGET;
  // A site whose link referral is switched off (partner features) behaves like an ended partnership: the page opens, no session.
  const referOn = link.hotel_id === null || referFeatureOn(link.hotel_features);
  const live = link.status === "active" && (link.hotel_id === null || link.hotel_status === "active") && referOn;
  const excluded = uaClass !== "human" || !live;
  const at = new Date(now).toISOString();
  const lang = target.match(/^\/(en|es|ja|fr|zh-tw|ko)/)?.[1] ?? null;
  // A repeat arrival through the same link within the visit window keeps its session.
  let reused = false, sessionId: string | null = null;
  if (!excluded) {
    const prior = readCookie(input.cookie, REFERRAL_COOKIE);
    const existing = prior && /^[A-Za-z0-9_-]{16,64}$/.test(prior)
      ? await db.first<{ id: string; last_seen_at: string; expires_at: string }>(`SELECT id, last_seen_at, expires_at FROM referral_sessions WHERE id = ? AND link_id = ? AND revoked = 0`, [prior, link.id])
      : null;
    if (existing && now - Date.parse(existing.last_seen_at) <= VISIT_WINDOW_MS && Date.parse(existing.expires_at) > now) { sessionId = existing.id; reused = true; }
    else sessionId = randomId();
  }
  const visitor = excluded ? null : await visitorWindow(db, readCookie(input.cookie, VISITOR_COOKIE),
    link.hotel_id ? `partner:${link.hotel_id}` : `chain:${link.chain_profile_id ?? link.id}`, now, input.secure ?? true);
  const statements = [
    { sql: `INSERT INTO referral_events (id, link_id, hotel_id, session_id, at, ua_class, excluded, lang, visitor_window_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      params: [randomId(), link.id, link.hotel_id, sessionId, at, uaClass, excluded ? 1 : 0, lang, visitor?.id ?? null] },
  ];
  if (sessionId && reused) {
    statements.push({ sql: `UPDATE referral_sessions SET last_seen_at = ? WHERE id = ?`, params: [at, sessionId] });
  } else if (sessionId) {
    statements.push({ sql: `INSERT INTO referral_sessions (id, hotel_id, link_id, created_at, last_seen_at, expires_at, revoked) VALUES (?, ?, ?, ?, ?, ?, 0)`,
      params: [sessionId, link.hotel_id, link.id, at, at, new Date(now + REFERRAL_TTL_MS).toISOString()] });
  }
  await db.batch(statements);
  return { redirect: target, recorded: true, uaClass, linkId: link.id, ...(visitor ? { visitorCookie: visitor.cookie } : {}), ...(sessionId ? { setCookie: referralCookie(sessionId, input.secure ?? true) } : {}) };
}

export interface ReferralContext { sessionId: string; hotelId: string | null; linkId: string; chainProfileId: string | null; medium: string }

/** The live referral a request carries, from its cookie: the session must
 *  exist, be unexpired and unrevoked, and its link's hotel must still be a
 *  partner. Touches `last_seen_at`; never extends the expiry (要件 3.3). */
export async function activeReferral(db: SqlDb, cookieHeader: string | null | undefined, now = Date.now()): Promise<ReferralContext | null> {
  const id = readCookie(cookieHeader, REFERRAL_COOKIE);
  if (!id || !/^[A-Za-z0-9_-]{16,64}$/.test(id)) return null;
  const row = await db.first<{ id: string; hotel_id: string | null; link_id: string; expires_at: string; revoked: number; chain_profile_id: string | null; medium: string; link_status: string; hotel_status: string | null }>(
    `SELECT s.id, s.hotel_id, s.link_id, s.expires_at, s.revoked, l.chain_profile_id, l.medium, l.status AS link_status, h.status AS hotel_status
       FROM referral_sessions s JOIN referral_links l ON l.id = s.link_id LEFT JOIN hotels h ON h.id = s.hotel_id WHERE s.id = ?`, [id]);
  if (!row || row.revoked || Date.parse(row.expires_at) <= now) return null;
  if (row.hotel_id !== null && row.hotel_status !== "active") return null;
  await db.run(`UPDATE referral_sessions SET last_seen_at = ? WHERE id = ?`, [nowIso(), id]);
  return { sessionId: row.id, hotelId: row.hotel_id, linkId: row.link_id, chainProfileId: row.chain_profile_id, medium: row.medium };
}

/** A new public token for a link: 22 characters of base64url (128 bits). */
export const newLinkToken = () => randomId();
