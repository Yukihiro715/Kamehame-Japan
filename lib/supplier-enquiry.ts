import { CONSULTATION_URL, CONSULTATION_LABEL, CONSULTATION_NOTE, EMAIL_OPTION } from "./supplier-consultation";
import { HELLO, PDF, brochureLink, markBrochureSent } from "./supplier-brochure";
import { validateSupplierPricing, formatSupplierPricing, type SupplierPricing } from "./supplier-pricing";
import { parseSupplierAttachments, parseSupplierPhotos, MAX_SUPPLIER_TOTAL_BYTES, type SupplierAttachment } from "./supplier-attachments";
import { SUPPLIER_POLICY_VERSION, SUPPLIER_PRICE_NOTE, SUPPLIER_SCOPE_NOTE } from "./supplier-policy";
import { recipientAllowed, type PortalMailEnv } from "./portal/mail";

export const SUPPLIER_FIELD_LABELS = {
  company: "会社・施設名", name: "ご担当者名", email: "メールアドレス", phone: "電話番号",
  location: "所在地", websiteUrl: "公式サイト・紹介ページ", message: "ご相談内容",
  title: "体験名", category: "体験の種類", description: "体験の内容・魅力", duration: "所要時間",
  capacity: "最少・最大人数", availability: "受入可能日時・予約締切", languages: "当日の対応言語・通訳",
  meetingPoint: "開催・集合場所（予約確定後に共有）", meetingMapUrl: "集合・開催場所のGoogle マップURL（予約確定後に共有）", snsUrl: "事業者SNSアカウントURL", included: "料金に含まれるもの", excluded: "含まれないもの",
  cancellation: "キャンセル条件", priceUnit: "料金の単位・人数条件", retailPrice: "一般販売価格（税込・円）",
  wholesalePrice: "希望卸価格（税込・円）", photosUrl: "写真・資料の共有URL", notes: "補足事項",
} as const;
type Field = keyof typeof SUPPLIER_FIELD_LABELS;
type Submission = { kind: "consult" | "brochure" | "apply"; requestId: string; fields: Partial<Record<Field, string>>; pricing?: SupplierPricing; attachments?: SupplierAttachment[]; photos?: SupplierAttachment[]; photoPromotionConsent?: boolean };
const LIMITS: Record<Field, number> = {
  company: 160, name: 120, email: 200, phone: 60, location: 300, websiteUrl: 1000, message: 3000,
  title: 160, category: 80, description: 4000, duration: 160, capacity: 160, availability: 1000,
  languages: 300, meetingPoint: 1000, meetingMapUrl: 1000, snsUrl: 1000, included: 1500, excluded: 1500, cancellation: 2000,
  priceUnit: 160, retailPrice: 9, wholesalePrice: 9, photosUrl: 1000, notes: 3000,
};
const COMMON: Field[] = ["company", "name", "email"];
const APPLY: Field[] = ["location", "category", "title", "description", "duration", "capacity", "availability", "languages", "meetingPoint", "included", "cancellation"];
const CONSULT: Field[] = [...COMMON, "phone", "title", "websiteUrl", "message"];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function parseSupplierSubmission(body: Record<string, unknown>): Submission | null {
  if ((body.kind !== "brochure" && body.kind !== "consult" && body.kind !== "apply") || body.consent !== true || !UUID.test(String(body.requestId ?? ""))) return null;
  if (body.kind === "apply" && body.policyVersion !== SUPPLIER_POLICY_VERSION) return null;
  const fields: Submission["fields"] = {};
  for (const key of body.kind === "brochure" ? [...COMMON, "phone"] as Field[] : body.kind === "consult" ? CONSULT : Object.keys(LIMITS) as Field[]) {
    const value = body[key];
    if (value != null && typeof value !== "string") return null;
    const text = (value as string | undefined)?.trim() ?? "";
    if (text.length > LIMITS[key] || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(text)) return null;
    if (text) fields[key] = text;
  }
  for (const key of [...COMMON, ...(body.kind === "brochure" ? [] : body.kind === "consult" ? ["title", "message"] as Field[] : APPLY)]) if (!fields[key]) return null;
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(fields.email!)) return null;
  if (/[\r\n]/.test(fields.name! + fields.company!)) return null;
  for (const key of ["websiteUrl", "photosUrl", "meetingMapUrl", "snsUrl"] as const) {
    if (!fields[key]) continue;
    try { const url = new URL(fields[key]); if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) return null; } catch { return null; }
  }
  let pricing: SupplierPricing | undefined;
  let attachments: SupplierAttachment[] = [];
  let photos: SupplierAttachment[] = [];
  if (body.kind === "apply") {
    if (typeof body.photoPromotionConsent !== "boolean") return null;
    const parsedPhotos = parseSupplierPhotos(body.photos);
    if (!parsedPhotos) return null;
    photos = parsedPhotos;
    const parsedFiles = parseSupplierAttachments(body.attachments);
    if (!parsedFiles) return null;
    attachments = parsedFiles;
    if (attachments.reduce((n, f) => n + f.content.length / 4 * 3, 0) + photos.reduce((n, f) => n + f.content.length / 4 * 3, 0) > MAX_SUPPLIER_TOTAL_BYTES) return null;
    if (body.pricing !== undefined) {
      const checked = validateSupplierPricing(body.pricing, attachments.length);
      if (!checked.data || (checked.data.mode === "plans" && attachments.length)) return null;
      pricing = checked.data;
      delete fields.priceUnit; delete fields.retailPrice; delete fields.wholesalePrice;
    } else {
      if (attachments.length || !fields.priceUnit) return null;
      for (const key of ["retailPrice", "wholesalePrice"] as const) {
        if (!/^\d+$/.test(fields[key] || "") || Number(fields[key]) < 1 || Number(fields[key]) > 100_000_000) return null;
      }
    }
  } else if (body.pricing !== undefined || body.photos !== undefined || body.photoPromotionConsent !== undefined || (body.attachments !== undefined && (!Array.isArray(body.attachments) || body.attachments.length))) return null;
  return { kind: body.kind, requestId: String(body.requestId).toLowerCase(), fields, ...(pricing ? { pricing } : {}), ...(attachments.length ? { attachments } : {}), ...(photos.length ? { photos, photoPromotionConsent: body.photoPromotionConsent as boolean } : {}) };
}

export function supplierNotification(s: Submission) {
  const reference = `KHS-${s.requestId}`;
  const title = s.kind === "brochure" ? "施設向け資料請求" : s.kind === "consult" ? "掲載のご相談" : "体験情報の登録・審査待ち";
  return {
    subject: `【${title}】${s.fields.company}｜${reference}`,
    text: [
      title, `受付番号: ${reference}`, "",
      ...Object.entries(s.fields).map(([key, value]) => `${SUPPLIER_FIELD_LABELS[key as Field]}: ${value}`), "",
      ...(s.pricing ? [formatSupplierPricing(s.pricing), ""] : []),
      ...(s.attachments?.length ? [`添付料金表：${s.attachments.map(f => f.filename).join("、")}`, ""] : []),
      ...(s.photos?.length ? [`掲載用写真：${s.photos.map(f => f.filename).join("、")}`, `SNS等での写真利用許可：${s.photoPromotionConsent ? "許可あり" : "許可なし（掲載ページ用のみ）"}`, ""] : []),
      "プライバシーポリシーと対応のための情報利用に同意済み。",
      ...(s.kind === "apply" ? [`確認した条件: ${SUPPLIER_POLICY_VERSION}`, SUPPLIER_PRICE_NOTE, SUPPLIER_SCOPE_NOTE,
        "審査と掲載条件の合意が必要です。この登録による自動公開はありません。"] : s.kind === "brochure" ? ["施設向けのサービス資料をメールで自動案内しています。"] : [
        "担当者からご相談に返信してください。掲載をご希望の場合は、以下の登録URLをご案内ください。",
        "https://kamehame-japan.com/business/register/", "登録URLは相談者へ自動送信していません。",
      ]),
    ].join("\n"), reference,
  };
}

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]!));

function consultationUrl(schedule?: string) {
  return schedule && /^https:\/\/[^\s<>"']+$/.test(schedule) ? schedule : CONSULTATION_URL;
}

/** A receipt only: staff separately send the registration link after consultation. */
export function supplierAcknowledgement(s: Submission, url = PDF, schedule?: string) {
  const reference = `KHS-${s.requestId}`;
  const calendar = consultationUrl(schedule);
  const bookingText = CONSULTATION_NOTE + "\n" + CONSULTATION_LABEL + "\n" + calendar;
  const bookingHtml = `<p>${CONSULTATION_NOTE}</p><a href="${escapeHtml(calendar)}" style="display:inline-block;box-sizing:border-box;max-width:100%;padding:14px 16px;background:#c83d0c;color:#fff;font-size:15px;line-height:1.6;font-weight:bold;text-align:center;text-decoration:none">${CONSULTATION_LABEL}</a>`;
  if (s.kind === "brochure") {
    const greeting = [s.fields.company, s.fields.name + " 様"].join("\n");
    const intro = "このたびは、KAMEHAME JAPANのサービス資料をご請求いただき、誠にありがとうございます。下記のリンクから資料をダウンロードいただけます。";
    const topics = ["多言語の予約サイトに無料で掲載するまでの流れ", "外国人クリエイターの募集から来店・SNS投稿までの流れ", "予約手数料とSNSマッチングの料金、先着10社限定の3ヶ月無料キャンペーン"];
    const heading = "個別相談のご予約（オンライン・30分）";
    const help = "お店や施設に合った掲載方法や、どんなクリエイターを招待するとよいかなど、担当者がご相談を承ります。";
    const note = EMAIL_OPTION + "このメールにそのままご返信ください。ご登録内容を確認のうえ、担当者からお電話またはメールでご連絡する場合がございます。";
    const footer = "KAMEHAME JAPAN｜株式会社プロセント\n" + HELLO + "\n受付番号：" + reference;
    const lines = (v:string) => escapeHtml(v).replace(/\n/g,"<br>");
    return {
      subject: "【KAMEHAME JAPAN】サービス資料のご案内",
      text:[greeting,intro,"▼サービス資料（PDF）\n"+url,"資料では以下の内容をご確認いただけます。\n"+topics.map(t=>"・"+t).join("\n"),"▼"+heading+"\n"+help+"\n"+bookingText,note,footer].join("\n\n"),
      html:`<!doctype html><html lang="ja"><meta charset="utf-8"><body style="color:#24211f;font:16px/1.8 sans-serif"><div style="max-width:580px;margin:auto;padding:16px"><p>${lines(greeting)}</p><p>${intro.replace("下記のリンクから資料をダウンロードいただけます。","下のボタンから資料をご覧いただけます。")}</p>
      <h2 style="font-size:18px">サービス資料</h2>
      <a style="display:inline-block;background:#c83d0c;color:#fff;text-decoration:none;padding:12px 22px;border-radius:28px;font-weight:bold" href="${escapeHtml(url)}">サービス資料を見る（PDF）</a>
      <p>資料では以下の内容をご確認いただけます。</p><ul style="padding-left:22px">${topics.map(t=>"<li>"+t+"</li>").join("")}</ul>
      <h2 style="font-size:18px">${heading}</h2><p>${help}</p>${bookingHtml}
      <p>${note}</p><hr style="border:0;border-top:1px solid #ddd"><p style="font-size:13px">${lines(footer)}</p></div></body></html>`
    };
  }
  const paragraphs = [
    `${s.fields.company}\n${s.fields.name} 様`,
    "このたびは、KAMEHAME JAPANへ掲載のご相談をいただき、ありがとうございます。",
    "ご相談を受け付けました。担当者が内容を確認し、こちらのメールアドレスへあらためてご連絡いたします。",
    "掲載に向けた詳しい体験情報や条件は、ご相談の後にご案内する登録フォームからお伺いします。",
    bookingText,
    EMAIL_OPTION + "ご質問や補足は、このメールにそのままご返信ください。",
    `受付番号：${reference}`,
    "KAMEHAME JAPAN\n株式会社プロセント\nhello@kamehame-japan.com",
  ];
  return {
    subject: "【KAMEHAME JAPAN】掲載のご相談ありがとうございます",
    text: paragraphs.join("\n\n"),
    html: `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;background:#faf8f1;color:#242d29"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center" style="padding:32px 16px"><table role="presentation" width="600" cellspacing="0" cellpadding="0" style="width:100%;max-width:600px;background:#fffdf8;border-radius:12px"><tr><td style="padding:32px 28px;font:16px/1.9 Arial,Meiryo,sans-serif;word-break:break-word"><p style="margin:0 0 28px;color:#c95025;font-size:13px;font-weight:bold;letter-spacing:2px">KAMEHAME JAPAN</p><h1 style="font-size:23px;line-height:1.6;margin:0 0 28px">ご相談ありがとうございます。</h1>${paragraphs.map(p => p === bookingText ? bookingHtml : `<p style="margin:0 0 20px">${escapeHtml(p).replace(/\n/g, "<br>")}</p>`).join("")}</td></tr></table></td></tr></table></body></html>`,
  };
}

export interface SupplierEnv extends PortalMailEnv { DB?: unknown; SUPPLIER_CALENDAR_URL?: string; CONTACT_TO?: string; ARCHIVE_TO?: string }
const MAX_BODY_BYTES = 12 * 1024 * 1024;
const MAX_TEXT_BODY_BYTES = 96_000;
const reply = (body: object, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
// A bounded, per-isolate burst guard. Charge requests before reading or parsing a body.
const attempts = new Map<string, { count: number; expires: number }>();
function rateAllowed(ip: string | null) {
  if (!ip) return true;
  const now = Date.now(), old = attempts.get(ip);
  if (old && old.expires > now) { old.count++; return old.count <= 10; }
  if (attempts.size >= 4096) for (const [key, value] of attempts) if (value.expires <= now) attempts.delete(key);
  if (attempts.size >= 4096) return false;
  attempts.set(ip, { count: 1, expires: now + 15 * 60_000 });
  return true;
}

/** Consultations send a team notification and thank-you receipt together; registration links remain manual. */
export async function handleSupplierSubmission(request: Request, env: SupplierEnv, fetchImpl: typeof fetch = fetch): Promise<Response> {
  // Reject cross-origin traffic before charging a shared IP quota; neither path reads a body.
  const origin = request.headers.get("origin");
  if (origin !== new URL(request.url).origin) return reply({ ok: false, error: "origin" }, 403);
  if (!rateAllowed(request.headers.get("cf-connecting-ip"))) return reply({ ok: false, error: "rate_limited" }, 429);
  if (!request.headers.get("content-type")?.startsWith("application/json")) return reply({ ok: false, error: "content_type" }, 415);
  if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES) return reply({ ok: false, error: "too_large" }, 413);
  let body: Record<string, unknown>;
  try {
    // Bound streamed requests too, even when Content-Length is absent or false.
    const reader = request.body?.getReader();
    if (!reader) return reply({ ok: false, error: "bad_json" }, 400);
    const decoder = new TextDecoder(); let raw = "", bytes = 0;
    while (true) {
      const chunk = await reader.read(); if (chunk.done) break;
      bytes += chunk.value.byteLength;
      if (bytes > MAX_BODY_BYTES) { await reader.cancel(); return reply({ ok: false, error: "too_large", message: "添付ファイルの合計は8MB以下にしてください。" }, 413); }
      raw += decoder.decode(chunk.value, { stream: true });
    }
    raw += decoder.decode();
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return reply({ ok: false, error: "invalid" }, 400);
    body = parsed as Record<string, unknown>;
    if (bytes > (body.kind === "apply" ? 256_000 : MAX_TEXT_BODY_BYTES) && (body.kind !== "apply" || !Array.isArray(body.photos) || !body.photos.length)) return reply({ ok: false, error: "too_large" }, 413);
  } catch { return reply({ ok: false, error: "bad_json" }, 400); }
  if (body.website) return reply({ ok: true, reference: "KHS-RECEIVED" });
  const submission = parseSupplierSubmission(body);
  if (!submission) {
    const pricingError = body.kind === "apply" && body.pricing !== undefined ? validateSupplierPricing(body.pricing, Array.isArray(body.attachments) ? body.attachments.length : 0).error : undefined;
    const photoError = body.kind === "apply" && parseSupplierPhotos(body.photos) === null;
    const fileError = body.kind === "apply" && parseSupplierAttachments(body.attachments) === null;
    return reply({ ok: false, error: "invalid", message: photoError ? "掲載用の写真を1枚以上アップロードしてください。PNG・JPEG・WebP、1枚5MB、料金表を含め合計8MBまでです。" : fileError ? "添付ファイルの形式・内容・サイズをご確認ください。PDF・Excel・画像、1件5MB・合計8MBまでです。" : pricingError || "必須項目と入力内容をご確認ください。" }, 400);
  }
  if (!env.RESEND_API_KEY || (env.KH_ENV === "staging" && !env.CONTACT_TO)) return reply({ ok: false, error: "unconfigured" }, 503);
  const to = [...new Set([env.CONTACT_TO, env.ARCHIVE_TO, ...(env.KH_ENV === "staging" ? [] : [HELLO])].map(x=>x?.trim().toLowerCase()).filter((x): x is string => !!x))];
  const sendReceipt = submission.kind !== "apply";
  if (![...to, ...(sendReceipt ? [submission.fields.email!] : [])].every(x => recipientAllowed(env, x))) return reply({ ok: false, error: "unconfigured" }, 503);
  const { subject, text, reference } = supplierNotification(submission);
  const notification = { from: "KAMEHAME JAPAN <enquiries@kamehame-japan.com>", to, reply_to: submission.fields.email,
    subject, text, ...(submission.photos?.length || submission.attachments?.length ? { attachments: [...(submission.photos || []), ...(submission.attachments || [])] } : {}), tags: [{ name: "kind", value: `supplier-${submission.kind}` }] };
  let link = PDF;
  if (submission.kind === "brochure") {
    try { link = await brochureLink(env, reference); }
    catch { console.error("Brochure tracking unavailable, sending direct PDF"); }
  }
  const payload = sendReceipt ? [notification, {
    from: "KAMEHAME JAPAN <hello@kamehame-japan.com>", to: [submission.fields.email!], reply_to: "hello@kamehame-japan.com",
    ...supplierAcknowledgement(submission, link, env.SUPPLIER_CALENDAR_URL), tags: [{ name: "kind", value: submission.kind === "brochure" ? "supplier-brochure-delivery" : "supplier-ack" }],
  }] : notification;
  try {
    const response = await fetchImpl(`https://api.resend.com/emails${sendReceipt ? "/batch" : ""}`, {
      method: "POST", signal: AbortSignal.timeout(15_000),
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json", "Idempotency-Key": `supplier/${submission.kind === "brochure" ? "brochure-v2" : sendReceipt ? "consult-v2" : "apply"}/${submission.requestId}` },
      body: JSON.stringify(payload),
    });
    if (!response.ok) return reply({ ok: false, error: "send_failed" }, 502);
    const sent = await response.json() as { id?: string; data?: { id?: string }[] };
    const accepted = sendReceipt ? Array.isArray(sent.data) && sent.data.length === 2 && sent.data.every(mail => typeof mail?.id === "string" && mail.id.length > 0) : !!sent.id;
    if (!accepted) return reply({ ok: false, error: "send_failed" }, 502);
    if (submission.kind === "brochure" && link !== PDF) {
      await markBrochureSent(env, reference, submission.fields.company!).catch(() => console.error("Brochure label unavailable"));
    }
    return reply({ ok: true, reference, ...(sendReceipt ? { consultationUrl: consultationUrl(env.SUPPLIER_CALENDAR_URL) } : {}) });
  } catch { return reply({ ok: false, error: "send_failed" }, 502); }
}
