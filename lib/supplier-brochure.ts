import { d1Db, isD1Like } from "./referral/db";
import { sendPortalMail, type PortalMailEnv } from "./portal/mail";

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

export async function recordBrochureClick(request: Request, env: Env, token: string, send = fetch) {
  if (!isD1Like(env.DB) || request.method !== "GET") return;
  const h = request.headers;
  if (/prefetch|preview|prerender/i.test([h.get("purpose"),h.get("sec-purpose"),h.get("x-purpose")].join(" ")) ||
      /scanner|crawler|bot\b|spider|linkpreview|safelinks|proofpoint|barracuda|facebookexternalhit/i.test(h.get("user-agent") || "")) return;
  const row = await d1Db(env.DB).first<{reference:string; clicks:number}>(
    "UPDATE supplier_brochure_clicks SET first_clicked_at=coalesce(first_clicked_at,unixepoch()),last_clicked_at=unixepoch(),clicks=clicks+1 WHERE token=? RETURNING reference,clicks", [token]);
  if (row?.clicks !== 1) return;
  const status = await sendPortalMail(env, { to:HELLO, subject:"【資料リンク初回アクセス】" + row.reference,
    text:["施設向けサービス資料のリンクに初めてアクセスがありました。","受付番号：" + row.reference,
      "この受付番号で資料請求の通知メールを検索すると、会社・施設名とご担当者を確認できます。","メールのセキュリティチェックによるアクセスも含まれる場合があります。"].join("\n"),
    idempotencyKey:"brochure-first/" + row.reference },send);
  if (status !== "sent") console.error("Brochure notification",status);
}
