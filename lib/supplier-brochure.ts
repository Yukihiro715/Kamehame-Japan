import { d1Db, isD1Like } from "./referral/db";
import type { PortalMailEnv } from "./portal/mail";

export const HELLO = "hello@kamehame-japan.com";
export const PDF = "https://kamehame-japan.com/kamehame-business.pdf";
type Env = PortalMailEnv & { DB?: unknown };

// Only an opaque random identifier appears in the URL. Keep the same link on retries.
export async function brochureLink(env: Env, reference: string) {
  if (!isD1Like(env.DB)) return PDF;
  const db = d1Db(env.DB);
  await db.run("INSERT OR IGNORE INTO supplier_brochure_clicks(reference, token, created_at) VALUES (?, ?, unixepoch())",
    [reference, crypto.randomUUID()]);
  const row = await db.first<{token:string}>("SELECT token FROM supplier_brochure_clicks WHERE reference=?", [reference]);
  if (!row) throw new Error("No brochure identifier");
  return "https://kamehame-japan.com/business/guide/" + row.token;
}

export async function recordBrochureClick(request: Request, env: Env, token: string) {
  if (!isD1Like(env.DB) || request.method !== "GET") return;
  const h = request.headers;
  if (/prefetch|preview|prerender/i.test([h.get("purpose"),h.get("sec-purpose"),h.get("x-purpose")].join(" ")) ||
      /scanner|crawler|bot\b|spider|linkpreview|safelinks|proofpoint|barracuda|facebookexternalhit/i.test(h.get("user-agent") || "")) return;
  await d1Db(env.DB).run(
    "UPDATE supplier_brochure_clicks SET first_clicked_at=coalesce(first_clicked_at,unixepoch()),last_clicked_at=unixepoch(),clicks=clicks+1 WHERE token=?", [token]);
}

export async function markBrochureSent(env: Env, reference: string, company: string) {
  if (!isD1Like(env.DB)) return;
  await d1Db(env.DB).run("UPDATE supplier_brochure_clicks SET company=? WHERE reference=? AND company IS NULL", [company,reference]);
}
