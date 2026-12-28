import { pick } from "./lang-pick";
import { PARTNER_INVITE_HOURS } from "./password-policy";
/** Mail from the portals (sign-in codes, invitations, later statement notices).
 *
 *  Sent through Resend with the existing key. On the staging Worker nothing
 *  leaves unless the recipient is on NOTIFY_ALLOWLIST (addresses or domains,
 *  comma separated), so a test never reaches a real hotel. */
export interface PortalMailEnv { RESEND_API_KEY?: string; KH_ENV?: string; NOTIFY_ALLOWLIST?: string; /** The first operator: this e-mail may sign in as ops_admin while no operator exists yet. */ PORTAL_BOOTSTRAP_ADMIN?: string }

export const PORTAL_MAIL_FROM = "KAMEHAME JAPAN <hello@kamehame-japan.com>";

export type MailOutcome = "sent" | "unconfigured" | "blocked" | "failed";

export function recipientAllowed(env: PortalMailEnv, to: string): boolean {
  if (env.KH_ENV !== "staging") return true;
  const list = (env.NOTIFY_ALLOWLIST ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  const email = to.toLowerCase();
  return list.some((entry) => (entry.startsWith("@") ? email.endsWith(entry) : entry === email));
}

export async function sendPortalMail(env: PortalMailEnv, mail: { to: string; subject: string; text: string; html?:string; idempotencyKey?:string }, fetchImpl: typeof fetch = fetch): Promise<MailOutcome> {
  if (!env.RESEND_API_KEY) return "unconfigured";
  if (!recipientAllowed(env, mail.to)) return "blocked";
  try {
    const res = await fetchImpl("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json", ...(mail.idempotencyKey?{"Idempotency-Key":mail.idempotencyKey}:{}) },
      signal: AbortSignal.timeout(10000),
      body: JSON.stringify({ from: PORTAL_MAIL_FROM, to: [mail.to], subject: mail.subject, text: mail.text, ...(mail.html?{html:mail.html}:{}), tags: [{ name: "kind", value: "portal" }] }),
    });
    return res.ok ? "sent" : "failed";
  } catch {
    return "failed";
  }
}

/** Mail languages: Spanish-speaking users receive the English templates until Spanish mails exist. */
export type MailLang = "ja" | "en" | "es";
export const mailLangOf = (v: unknown): MailLang => (v === "en" || v === "es" ? v : "ja");
const yenEn = (n: number) => `${n < 0 ? "−" : ""}¥${Math.abs(n).toLocaleString("en-US")}`;
const periodEn = (period: string) => { const [y, q] = period.split("-Q"); return `Q${q} ${y}`; };
const SIGN_EN = "KAMEHAME JAPAN (Prosent Inc.)";

export const loginCodeMail = (code: string, kind: "hotel" | "ops", lang: MailLang = "ja") => (lang === "en" || lang === "es") && kind === "hotel" ? ({
  subject: `[KAMEHAME JAPAN] Your partner portal sign-in code: ${code}`,
  text: [
    `Sign-in code: ${code}`,
    "",
    "It is valid for 10 minutes. Go back to the sign-in page and enter this code.",
    "If you did not request it, simply ignore this e-mail and never share the code.",
    "",
    SIGN_EN,
  ].join("\n"),
}) : ({
  subject: `【KAMEHAME JAPAN】${kind === "ops" ? "運営画面" : "パートナー向け管理画面"}のサインインコード: ${code}`,
  text: [
    `サインインコード: ${code}`,
    "",
    "有効期限は10分です。サインイン画面に戻り、このコードを入力してください。",
    "このメールに心当たりがない場合は、何もせずに破棄してください。コードを他の人に伝えないでください。",
    "",
    "KAMEHAME JAPAN（株式会社プロセント）",
  ].join("\n"),
});

export const inviteMail = (p: {
  name: string | null; loginUrl: string; scopeLabel: string; roleLabel: string;
  passwordLogin?: boolean; lang?: MailLang; setupUrl?: string; hasPassword?: boolean;
}) => {
  const recoveryJa = `期限が切れた場合は、${p.loginUrl} の「パスワードを忘れた方」から再発行できます。`;
  const recoveryEn = `If the link expires, request a new one from Forgot password at ${p.loginUrl}.`;
  const recoveryEs = `Si el enlace caduca, solicite otro desde la opción para configurar o recuperar la contraseña en ${p.loginUrl}.`;
  const login = p.setupUrl ? pick(p.lang,
    `以下のリンクから初回パスワードを設定してください（${PARTNER_INVITE_HOURS}時間有効・1回限り）。
${p.setupUrl}

${recoveryJa}`,
    `Set your password using this link (valid for ${PARTNER_INVITE_HOURS} hours, one use).
${p.setupUrl}

${recoveryEn}`,
    `Configure su contraseña con este enlace (válido durante ${PARTNER_INVITE_HOURS} horas, de un solo uso).
${p.setupUrl}

${recoveryEs}`)
    : p.hasPassword ? pick(p.lang,
      `現在のメールアドレスとパスワードでサインインしてください。
${p.loginUrl}`,
      `Sign in using your existing email and password.
${p.loginUrl}`,
      `Inicie sesión con su correo electrónico y contraseña actuales.
${p.loginUrl}`)
    : p.passwordLogin ? pick(p.lang, recoveryJa, recoveryEn, recoveryEs)
    : pick(p.lang, `${p.loginUrl} を開き、メールで届く6桁のコードでサインインしてください。`,
      `Open ${p.loginUrl} and sign in with the six-digit code sent by email.`,
      `Abra ${p.loginUrl} e inicie sesión con el código de seis dígitos recibido por correo.`);
  return {
    subject: pick(p.lang, "【KAMEHAME JAPAN】パートナー向け管理画面へのご招待", "[KAMEHAME JAPAN] Your invitation to the partner portal", "[KAMEHAME JAPAN] Invitación al portal de socios"),
    text: [
      pick(p.lang, p.name ? `${p.name} 様` : "ご担当者様", p.name ? `Dear ${p.name},` : "Hello,", p.name ? `Hola, ${p.name}:` : "Hola:"),
      "",
      pick(p.lang, "KAMEHAME JAPAN のパートナー向け管理画面を発行いたしました。",
        `You have been registered on the KAMEHAME JAPAN partner portal (${p.scopeLabel}) as ${p.roleLabel}.`,
        `Se le ha registrado en el portal de socios de KAMEHAME JAPAN (${p.scopeLabel}) con el rol ${p.roleLabel}.`),
      "",
      login,
      "",
      pick(p.lang, "ご不明な点は hello@kamehame-japan.com までご連絡ください。", "Questions? Write to hello@kamehame-japan.com.", "Si tiene preguntas, escriba a hello@kamehame-japan.com."),
    ].join("\n"),
  };
};

const yenJa = (n: number) => `${n < 0 ? "−" : ""}${Math.abs(n).toLocaleString("ja-JP")}円`;
const periodJa = (period: string) => { const [y, q] = period.split("-Q"); return `${y}年 第${q}四半期（${(Number(q) - 1) * 3 + 1}〜${Number(q) * 3}月）`; };

/** A statement was issued: the partner's billing contact sees the totals and the dispute window. */
export const statementIssuedMail = (p: { entityName: string; period: string; grossJpy: number; transferJpy: number; carriedOutJpy: number; payDate: string | null; deadline: string | null; url: string; lang?: MailLang }) => (p.lang === "en" || p.lang === "es") ? ({
  subject: `[KAMEHAME JAPAN] Commission payment notice (${periodEn(p.period)})`,
  text: [
    `To ${p.entityName},`,
    "",
    `The commission payment notice for ${periodEn(p.period)} has been issued.`,
    "",
    `Total including tax: ${yenEn(p.grossJpy)}`,
    p.transferJpy > 0 ? `Transfer: ${yenEn(p.transferJpy)} (scheduled ${p.payDate ?? "—"})` : `No transfer this time (${p.carriedOutJpy >= 0 ? "below the minimum payout, carried to the next period" : "a negative balance after refunds, offset next period"}: ${yenEn(p.carriedOutJpy)})`,
    "",
    "Please review it on the portal (sign in with a billing account):",
    p.url,
    "",
    `If anything differs, raise a dispute on that page by ${p.deadline ?? "the deadline"}. Without a reply by then, the notice counts as acknowledged and the payment proceeds.`,
    "",
    SIGN_EN,
  ].join("\n"),
}) : ({
  subject: `【KAMEHAME JAPAN】紹介料のお支払い通知書（${periodJa(p.period)}）`,
  text: [
    `${p.entityName} 御中`,
    "",
    `${periodJa(p.period)}の紹介料のお支払い通知書を発行しました。`,
    "",
    `税込合計: ${yenJa(p.grossJpy)}`,
    p.transferJpy > 0 ? `お振込予定額: ${yenJa(p.transferJpy)}（お振込予定日 ${p.payDate ?? "—"}）` : `今回のお振込はありません（${p.carriedOutJpy >= 0 ? "最低お支払額未満のため次回へ繰越" : "返金による差額を次回で相殺"}: ${yenJa(p.carriedOutJpy)}）`,
    "",
    "内容は次の画面でご確認ください（請求担当者の権限でサインイン）。",
    p.url,
    "",
    `内容に相違がある場合は、${p.deadline ?? "期限"}までに画面の「異議を申し立てる」からお知らせください。期限までにご連絡がない場合は、ご確認いただいたものとして手続きを進めます。`,
    "",
    "KAMEHAME JAPAN（株式会社プロセント）",
  ].join("\n"),
});

export const disputeResolvedMail = (p: { entityName: string; period: string; outcome: "upheld" | "rejected"; resolution: string; url: string; lang?: MailLang }) => (p.lang === "en" || p.lang === "es") ? ({
  subject: `[KAMEHAME JAPAN] Reply to your dispute (${periodEn(p.period)})`,
  text: [
    `To ${p.entityName},`,
    "",
    `Our reply to your dispute on the ${periodEn(p.period)} payment notice:`,
    "",
    `Outcome: ${p.outcome === "upheld" ? "corrected as you asked (a revised notice follows)" : "the notice stands as issued"}`,
    `Details: ${p.resolution}`,
    "",
    p.url,
    "",
    SIGN_EN,
  ].join("\n"),
}) : ({
  subject: `【KAMEHAME JAPAN】異議申立てへの回答（${periodJa(p.period)}）`,
  text: [
    `${p.entityName} 御中`,
    "",
    `${periodJa(p.period)}の支払通知書への異議申立てについて、次のとおり回答します。`,
    "",
    `結果: ${p.outcome === "upheld" ? "お申し出のとおり訂正します（訂正版の通知書を改めて発行します）" : "原案のとおりとさせていただきます"}`,
    `内容: ${p.resolution}`,
    "",
    p.url,
    "",
    "KAMEHAME JAPAN（株式会社プロセント）",
  ].join("\n"),
});

export const payoutPaidMail = (p: { entityName: string; periods: string[]; transferJpy: number; paidAt: string; reference: string | null; url: string; lang?: MailLang }) => (p.lang === "en" || p.lang === "es") ? ({
  subject: "[KAMEHAME JAPAN] Your commission has been transferred",
  text: [
    `To ${p.entityName},`,
    "",
    `The commission for ${p.periods.map(periodEn).join(", ")}, ${yenEn(p.transferJpy)}, was transferred on ${p.paidAt}.${p.reference ? ` (reference ${p.reference})` : ""}`,
    "",
    p.url,
    "",
    SIGN_EN,
  ].join("\n"),
}) : ({
  subject: "【KAMEHAME JAPAN】紹介料のお振込を完了しました",
  text: [
    `${p.entityName} 御中`,
    "",
    `${p.periods.map(periodJa).join("、")}の紹介料 ${yenJa(p.transferJpy)} を ${p.paidAt} にお振込しました。${p.reference ? `（参照番号 ${p.reference}）` : ""}`,
    "",
    p.url,
    "",
    "KAMEHAME JAPAN（株式会社プロセント）",
  ].join("\n"),
});

// ---- the booking relay (docs/PARTNER_PLATFORM_STAGE1.md 4.5, E-8) -----------

const SIGN = "KAMEHAME JAPAN（株式会社プロセント）";
/** To operations: a partner opened a case. */
export const caseCreatedMail = (p: { publicRef: string; siteName: string; experienceTitle: string; preferredDate: string | null; guests: number | null; url: string }) => ({
  subject: `【取り次ぎ】新しい案件 ${p.publicRef}（${p.siteName}）`,
  text: [`${p.siteName} から取り次ぎ案件が登録されました。`, "", `案件: ${p.publicRef}`, `体験: ${p.experienceTitle}`, `希望日: ${p.preferredDate ?? "未定"}　人数: ${p.guests ?? "未定"}`, "", p.url, "", SIGN].join("\n"),
});
/** To the partner: operations shared a quote; the customer link is on the case page. */
export const quoteSharedMail = (p: { publicRef: string; experienceTitle: string; totalJpy: number; validUntil: string | null; paymentMode: string; url: string; lang?: MailLang }) => (p.lang === "en" || p.lang === "es") ? ({
  subject: `[KAMEHAME JAPAN] A quote is ready for case ${p.publicRef}`,
  text: [`A quote for case ${p.publicRef} (${p.experienceTitle}) is ready for your customer.`, "", `Total: ${yenEn(p.totalJpy)} (tax included)`, `Valid until: ${p.validUntil ?? "—"}`, `Payment: ${p.paymentMode}`, "", "Copy the customer link from the case page and pass it on.", p.url, "", SIGN_EN].join("\n"),
}) : ({
  subject: `【KAMEHAME JAPAN】見積もりを共有しました ${p.publicRef}`,
  text: [`案件 ${p.publicRef}（${p.experienceTitle}）の見積もりをお客様向けに用意しました。`, "", `総額: ${yenJa(p.totalJpy)}（税込）`, `有効期限: ${p.validUntil ?? "—"}`, `お支払い: ${p.paymentMode}`, "", "案件ページからお客様向け URL をコピーしてお渡しください。", p.url, "", SIGN].join("\n"),
});
/** To the customer, in their language (English otherwise): the quote link. Nothing about the partner or the commission. */
export const quoteCustomerMail = (p: { lang: string; customerName: string; experienceTitle: string; totalJpy: number; validUntil: string | null; url: string }) => p.lang === "ja" ? ({
  subject: `【KAMEHAME JAPAN】お見積もり: ${p.experienceTitle}`,
  text: [`${p.customerName} 様`, "", `${p.experienceTitle} のお見積もりをご用意しました。内容のご確認とお支払いは、以下のページからお進みください。`, "", p.url, "", `総額: ${yenJa(p.totalJpy)}（税込）`, `有効期限: ${p.validUntil ?? "—"}`, "", "ご不明な点はこのメールへの返信でお知らせください。", "", SIGN].join("\n"),
}) : ({
  subject: `Your quote from KAMEHAME JAPAN: ${p.experienceTitle}`,
  text: [`Dear ${p.customerName},`, "", `Your quote for ${p.experienceTitle} is ready. Please review the details and, if you are happy with them, pay from the page below.`, "", p.url, "", `Total: ¥${p.totalJpy.toLocaleString("en-US")} (tax included)`, `Valid until: ${p.validUntil ?? "—"}`, "", "Reply to this e-mail with any question.", "", "KAMEHAME JAPAN (Prosent Inc.)"].join("\n"),
});
/** To the partner and to operations: the customer paid. */
export const casePaidMail = (p: { publicRef: string; experienceTitle: string; totalJpy: number; url: string; forOps: boolean; lang?: MailLang }) => (p.lang === "en" || p.lang === "es") ? ({
  subject: `[KAMEHAME JAPAN] Payment received for case ${p.publicRef}`,
  text: [`The payment of ${yenEn(p.totalJpy)} for case ${p.publicRef} (${p.experienceTitle}) has been received.`, "", "KAMEHAME JAPAN now secures the slot with the venue and confirms the booking; you will hear again once it is confirmed.", "", p.url, "", SIGN_EN].join("\n"),
}) : ({
  subject: `【KAMEHAME JAPAN】決済が完了しました ${p.publicRef}`,
  text: [`案件 ${p.publicRef}（${p.experienceTitle}）のお支払い ${yenJa(p.totalJpy)} を確認しました。`, "", p.forOps ? "空き枠を確保し、案件ページで「予約確定」を登録してください。" : "予約確定は運営が空き枠を確保したうえで登録します。確定後にあらためてお知らせします。", "", p.url, "", SIGN].join("\n"),
});
/** To the partner: the booking is confirmed. */
export const caseConfirmedMail = (p: { publicRef: string; experienceTitle: string; date: string | null; time?: string | null; totalJpy?: number; url: string; lang?: MailLang }) => {
  const details = [p.experienceTitle, p.date, p.time].filter(Boolean).join(" · ");
  const en = p.lang === "en" || p.lang === "es";
  return {
    subject: en ? `[KAMEHAME JAPAN] Booking confirmed · ${p.publicRef}` : `【KAMEHAME JAPAN】予約が確定しました · ${p.publicRef}`,
    text: [
      details,
      p.totalJpy !== undefined ? (en ? `Charged to the registered card: ${yenEn(p.totalJpy)}` : `登録済みカードへの請求額 ${yenEn(p.totalJpy)}`) : "",
      "",
      en ? "Open the case to view the reservation and choose how to deliver the ticket." : "案件ページで予約内容の確認とチケットの受け渡しができます。",
      p.url,
      "",
      en ? SIGN_EN : SIGN,
    ].join("\n"),
  };
};

/** Reply links open the authenticated case. */
export const caseMessageMail = (p: { publicRef: string; experienceTitle: string; from: "ops" | "partner"; body:string; attachment?:string; url: string; lang?: MailLang }) => {
  const en = p.lang === "en" || p.lang === "es";
  const sender = p.from === "ops" ? "KAMEHAME JAPAN" : en ? "the partner" : "パートナー";
  return {
    subject: en ? `[KAMEHAME JAPAN] New case message · ${p.publicRef}` : `【KAMEHAME JAPAN】案件チャットに${p.from === "ops" ? "運営から" : "パートナーから"}新着 · ${p.publicRef}`,
    text: [p.experienceTitle, en ? `You have a new message from ${sender}. Open the case to reply.` : `${sender}から新しいメッセージがあります。`, "", p.body, ...(p.attachment ? [(en ? "Attachment: " : "添付：") + p.attachment] : []), "", p.url, "", en ? SIGN_EN : SIGN].join("\n"),
  };
};
