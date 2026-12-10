"use client";

/** Pieces both portals use for a booking-relay case (lib/portal/cases.ts):
 *  status badges, the facts block, the quote card and the message thread. */
import { guideLanguages, sourceLabels, type GuideSource } from "@/lib/portal/guide-rules";
import type { BookingSchedule } from "@/lib/booking-schedule";
import { taxOnTotal } from "@/lib/referral/money";
import { Paperclip, Send } from "lucide-react";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { api, errorText, jst, pct, yen } from "./client";
import { label, portalLang, t, tx } from "./i18n";
import { Badge, Button, Field, Notice } from "./ui";

export type Kind = "hotel" | "ops";
export interface ExtraField { key: string; label: string; type: "text" | "select" | "bool"; options?: { value: string; label: string }[] }
export interface QuoteLine { kind: "base" | "addon" | "arrangement" | "onsite"; description: string; quantity: number; unitJpy: number; grossJpy: number; taxRateBp: number; commissionable: boolean }
export interface QuoteView { payOnAgreement?: boolean; hasCheckoutSession?: boolean; authorization?: { status: string; captureBefore: string | null; expired: boolean } | null; id: string; version: number; status: string; statusJa: string; title: string; remarks?: string | null; lines: QuoteLine[]; totalJpy: number; onsiteJpy: number; includes: string | null; excludes: string | null; onsiteNote: string | null; cancelTerms: string | null; confirmationNote: string | null; validUntil: string | null; paymentMode: string; paymentModeJa: string; shareUrl: string | null; createdBy: string; createdAt: string; sharedAt: string | null; paidAt: string | null; stripeSessionId: string | null; commission: { baseNetJpy: number; rateBp: number | null; estimateNetJpy: number | null; policyMissing: boolean } }
export interface MessageRow { id: string; visibility: "internal" | "partner" | "customer"; visibilityJa: string; author_kind: "ops" | "partner" | "system"; author_email: string | null; author_name?: string | null; body: string; attachment_key: string | null; attachment_name: string | null; attachment_type: string | null; attachment_size: number | null; created_at: string }
export interface CaseView { agency_pays?:number;
  venue_language?:string|null; interpreter_requested?:number|null; interpreter_language?:string|null; guide_source?:GuideSource|null; guide_fee?:string|null;
  id: string; public_ref: string; partner_ref: string | null; site_id: string; siteName: string; sitePublicId: string; entityName: string; createdBy: string | null; assignee: string | null; assignee_user_id: string | null;
  kind: "experience" | "free"; experience_slug: string | null; experienceTitle: string; experienceTitleEn: string; preferred_date: string | null; altDates: string[]; time_pref: string | null; child_ages_json?: string|null; guests: number | null; lang: string | null; requirements: string | null;
  customer_name: string; customer_email: string | null; customer_phone: string | null; customer_country: string | null; extra: Record<string, string>; extraFields: ExtraField[];
  status: string; statusJa: string; displayStatus: string; displayStatusJa: string; status_reason: string | null; reservation_id: string | null; assigned_ops: string | null; created_at: string; updated_at: string;
}
export interface CaseDetail { publicPath?: string | null; schedule?: BookingSchedule; cardAuthorizations?: boolean; case: CaseView; quotes: QuoteView[]; messages: MessageRow[]; reservation: { experience_date?: string | null; id: string; hotel_ref: string | null; status: string; statusJa: string; payment_status: string; paymentJa: string; amount_status: string } | null; entry: { commission_gross_jpy?:number|null; base_net_jpy: number; rate_bp: number | null; commission_net_jpy: number; status: string; statusJa: string; hold_reason: string | null; holdJa: string } | null; members: { userId: string; email: string; name: string | null; role: string }[] }

export const STATUS_TONE: Record<string, "neutral" | "ok" | "warn" | "bad" | "info"> = { received: "info", checking: "info", proposed: "warn", awaiting_customer: "warn", awaiting_payment: "warn", paid: "ok", confirmed: "ok", performed: "ok", cancelled: "bad", unavailable: "bad" };
export const QUOTE_TONE: Record<string, "neutral" | "ok" | "warn" | "bad" | "info"> = { draft: "neutral", shared: "warn", paid: "ok", superseded: "neutral", expired: "bad", void: "bad" };
export const LANG_JA: Record<string, string> = { en: "英語", ja: "日本語", es: "スペイン語", fr: "フランス語", "zh-tw": "繁体字中国語" };
export function bookingTone(status: string) {
  if (status === "paid" || status === "arranging") return "warn";
  if (status === "completed") return "ok";
  if (status === "provisional") return "info";
  return STATUS_TONE[status] ?? "neutral";
}
export function paymentTone(status: string) {
  if (status === "paid") return "ok";
  if (status === "disputed") return "bad";
  if (["partial", "partially_refunded", "authorized"].includes(status)) return "warn";
  return "neutral";
}
export const StatusBadge = ({ status }: { status: string; label?: string }) => <Badge tone={STATUS_TONE[status] ?? "neutral"}>{label(t().status.kase, status)}</Badge>;
/** The experience title in the portal's language. */
export const caseTitle = (c: Pick<CaseView, "experienceTitle" | "experienceTitleEn" | "kind">) => (portalLang() === "en" ? (c.kind === "free" ? "Open request" : c.experienceTitleEn) : c.experienceTitle);
/** Product-specific field labels are stored in Japanese; English partners get the fixed list. */
const EXTRA_EN: Record<string, string> = { interpreter: "Interpreter guide preference", area: "Preferred area / course", transfer: "Transfer needed", pickup: "Departure point (hotel name etc.)", rental_clubs: "Rental clubs", rental_shoes: "Rental shoes", handed_sizes: "Handedness, club preferences, shoe sizes", caddie: "Caddie", budget: "Budget (per person or total)", join_others: "Playing with other guests" };
const OPTION_EN: Record<string, string> = { needed: "Needed", not_needed: "Not needed", undecided: "Undecided", none: "None", some: "Some", all: "All", ok: "Fine", no: "No (private group)" };
export const extraLabel = (f: ExtraField) => (portalLang() === "en" ? EXTRA_EN[f.key] ?? f.label : f.label);
export const optionLabel = (o: { value: string; label: string }) => (portalLang() === "en" ? OPTION_EN[o.value] ?? o.label : o.label);

/** What the partner wrote about the customer and the request. */
export function caseParty(c: CaseView) {
  if (!c.child_ages_json || c.guests == null) return c.guests;
  const ages: number[] = JSON.parse(c.child_ages_json);
  const adults = c.guests - ages.length;
  return tx(`大人${adults}名・子ども${ages.length}名`, `${adults} adults · ${ages.length} children`, `${adults} adultos · ${ages.length} niños`) +
    (ages.length ? tx(`（${ages.join("、")}歳）`, ` (ages ${ages.join(", ")})`, ` (edades ${ages.join(", ")})`) : "");
}

export function CaseFacts({ c, showCustomer = true }: { c: CaseView; showCustomer?: boolean }) {
  const F = t().cases.facts, S = t().status, C = t().common;
  const extra = c.extraFields.filter((f) => c.extra[f.key]).map((f) => { const o = f.options?.find((x) => x.value === c.extra[f.key]); return [extraLabel(f), f.type === "select" && o ? optionLabel(o) : c.extra[f.key]] as const; });
  return (
    <dl className="pt-kv">
      <dt>{F.experience}</dt><dd>{caseTitle(c)}{c.kind === "free" && <span className="pt-muted">{F.free}</span>}</dd>
      <dt>{F.date}</dt><dd>{c.preferred_date?.replaceAll("-", "/") ?? C.undecided}{c.altDates.length ? <span className="pt-muted">{F.alt(c.altDates.map(day => day.replaceAll("-", "/")).join(", "))}</span> : null}{c.time_pref ? ` · ${c.time_pref}` : ""}</dd>
      <dt>{F.guests}</dt><dd>{caseParty(c) ?? C.undecided}</dd>
      {c.guide_source ? <>
        <dt>{tx("体験での希望言語","Preferred venue language","Idioma preferido")}</dt><dd>{c.venue_language ? tx(...guideLanguages[c.venue_language]) : "—"}</dd>
        <dt>{tx("通訳希望","Interpreter requested","Intérprete solicitado")}</dt><dd>{c.interpreter_requested ? tx("希望あり","Yes","Sí") : tx("希望なし","No","No")}</dd>
        {c.interpreter_language && <><dt>{tx("通訳言語","Interpreter language","Idioma de interpretación")}</dt><dd>{tx(...guideLanguages[c.interpreter_language])}</dd></>}
      </> : <><dt>{F.lang}</dt><dd>{label(S.lang, c.lang)}</dd></>}
      <dt>{tx("ガイド手配元","Guide arrangements","Organización del guía")}</dt><dd>{c.guide_source ? tx(...sourceLabels[c.guide_source]) : tx("未記録","Not recorded","Sin registrar")}{c.guide_fee && (c.guide_fee==="included" ? tx("（基本料金に含む）"," (included)"," (incluido)") : tx("（別途お見積もり）"," (quoted separately)"," (presupuesto aparte)"))}</dd>
      {showCustomer && <><dt>{F.customer}</dt><dd>{c.customer_name}{c.customer_country ? ` (${c.customer_country})` : ""}<br /><span className="pt-small">{c.customer_email ?? F.noEmail}{c.customer_phone ? ` · ${c.customer_phone}` : ""}</span></dd></>}
      {c.requirements && <><dt>{F.requirements}</dt><dd style={{ whiteSpace: "pre-wrap" }}>{c.requirements}</dd></>}
      {extra.map(([k, v]) => <ExtraRow key={k} k={k} v={v} />)}
      <dt>{tx("案件番号", "Case number", "Número de caso")}</dt><dd>{c.public_ref}</dd>
      <dt>{F.assignee}</dt><dd>{c.assignee ?? "—"}{c.partner_ref ? ` · ${F.ref} ${c.partner_ref}` : ""}</dd>
    </dl>
  );
}
const ExtraRow = ({ k, v }: { k: string; v: string }) => <><dt>{k}</dt><dd>{v}</dd></>;

/** One quote version. Partners see the commission preview; customers never see this card. */
export function QuoteCard({ q, kind, actions, paidEntry }: { q: QuoteView; kind: Kind; actions?: ReactNode; paidEntry?: CaseDetail["entry"] }) {
  const Q = t().cases.quote, S = t().status, C = t().common;
  const [copied, setCopied] = useState(false);

  const copy = async () => { if (!q.shareUrl) return; try { await navigator.clipboard.writeText(q.shareUrl); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { window.prompt(C.copy, q.shareUrl); } };
  return (
    <div className="pt-quote">
      <div><b>{q.title}</b> <Badge tone={QUOTE_TONE[q.status] ?? "neutral"}>{label(S.quote, q.status)}</Badge></div>
      {kind==="hotel" && <small className="pt-muted">{tx("体験名・キャンセル条件は、サポートが提示した見積もりの原文です。","The title and cancellation terms are shown as quoted by support.","El título y las condiciones se muestran tal como los compartió soporte.")}</small>}
      <dl className="pt-quote-dates pt-small pt-muted">
        <dt>{Q.created}</dt><dd><time dateTime={q.createdAt}>{jst(q.createdAt)}</time></dd>
        {q.paidAt && <><dt>{Q.paid}</dt><dd><time dateTime={q.paidAt}>{jst(q.paidAt)}</time></dd></>}
      </dl>
      <div className="pt-table-wrap"><table className="pt-table pt-table-compact">
        <thead><tr>{Q.head.map((h, i) => <th key={h} className={i >= 1 && i <= 3 ? "num" : undefined}>{h}</th>)}</tr></thead>
        <tbody>
          {q.lines.map((l, i) => <tr key={i}><td style={{ whiteSpace: "normal" }}>{l.description}</td><td className="num">{yen(l.unitJpy)}</td><td className="num">{l.quantity}</td><td className="num">{l.kind === "onsite" ? <span className="pt-muted">{yen(l.grossJpy)}{Q.onsite}</span> : yen(l.grossJpy)}</td><td>{l.commissionable ? C.yes : "—"}</td></tr>)}
          <tr><td colSpan={3}><b>{Q.total}</b></td><td className="num"><b>{yen(q.totalJpy)}</b></td><td /></tr>
          {q.onsiteJpy > 0 && <tr><td colSpan={3} className="pt-muted">{Q.onsiteTotal}</td><td className="num pt-muted">{yen(q.onsiteJpy)}</td><td /></tr>}
        </tbody>
      </table></div>
      <dl className="pt-kv">
        <dt>{Q.payment}</dt><dd>{label(S.paymentMode, q.paymentMode)}</dd>
        <dt>{Q.validUntil}</dt><dd>{q.validUntil ?? "—"}</dd>
        {q.includes && <><dt>{Q.includes}</dt><dd style={{ whiteSpace: "pre-wrap" }}>{q.includes}</dd></>}
        {q.excludes && <><dt>{Q.excludes}</dt><dd style={{ whiteSpace: "pre-wrap" }}>{q.excludes}</dd></>}
        {q.onsiteNote && <><dt>{Q.onsiteNote}</dt><dd style={{ whiteSpace: "pre-wrap" }}>{q.onsiteNote}</dd></>}
        {q.cancelTerms && <><dt>{Q.cancel}</dt><dd style={{ whiteSpace: "pre-wrap" }}>{q.cancelTerms}</dd></>}
        {q.confirmationNote && <><dt>{Q.confirmation}</dt><dd style={{ whiteSpace: "pre-wrap" }}>{q.confirmationNote}</dd></>}
        {q.remarks && <><dt>{tx("備考", "Notes", "Observaciones")}</dt><dd style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{q.remarks}</dd></>}
        {(kind === "ops" || q.status === "paid") && <><dt>{tx("コミッション率", "Commission rate", "Tasa de comisión")}</dt><dd>{pct((q.status === "paid" ? paidEntry?.rate_bp : null) ?? q.commission.rateBp)}{q.status === "paid" && paidEntry?.commission_gross_jpy != null && <> · {yen(paidEntry.commission_gross_jpy)}</>}</dd></>}
      </dl>
      {q.shareUrl && (
        <div className="pt-row">
          <span className="pt-small">{t().cases.customerUrl}: <a href={q.shareUrl} target="_blank" rel="noreferrer">{q.shareUrl}</a></span>
          <Button kind="secondary" small onClick={() => void copy()}>{copied ? C.copied : C.copy}</Button>
        </div>
      )}
      {actions && <div className="pt-row">{actions}</div>}
    </div>
  );
}

/** Raw-body upload to the case: the server names the key; the message that references it is posted separately. */
export async function uploadCaseFile(kind: Kind, caseId: string, file: File): Promise<{ key: string; name: string; type: string; size: number }> {
  const res = await fetch(`/api/portal/${kind}/cases/${caseId}/upload?name=${encodeURIComponent(file.name)}`, { method: "POST", credentials: "same-origin", headers: { "x-kh-portal": "1", "content-type": file.type || "application/octet-stream" }, body: file });
  const data = (await res.json().catch(() => ({}))) as { ok?: boolean; file?: { key: string; name: string; type: string; size: number }; error?: string; message?: string };
  const E = t().errors as Record<string, string>;
  if (!res.ok || !data.file) throw new Error((data.error && E[data.error]) ?? data.message ?? t().cases.thread.uploadFail);
  return data.file;
}

/** The thread: every message the viewer may see, and a composer. Operations choose the visibility; partners write to operations (and the customer when asked). */
export function CaseMessages({ kind, caseId, messages, onPosted, offers }: { kind: Kind; caseId: string; messages: MessageRow[]; offers?: { id: string; at: string; content: ReactNode }[]; onPosted: () => Promise<void> | void }) {
  const [body, setBody] = useState(""), [visibility, setVisibility] = useState<MessageRow["visibility"]>("partner"), [busy, setBusy] = useState(false), [err, setErr] = useState<string | null>(null), [hasFile, setHasFile] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [filename, setFilename] = useState("");
  const [noReply,setNoReply] = useState(false);
  const [mailNote, setMailNote] = useState("");
  const endpoint = `${kind}/cases/${caseId}`;
  const logRef = useRef<HTMLDivElement>(null);
  const [updates, setUpdates] = useState<MessageRow[]>([]);
  const entries = updates.length > messages.length ? updates : messages;
  const latest = entries.at(-1)?.id;
  const followLatest = useRef(true);
  const timeline = [
    ...entries.filter(m => !offers?.some(o => m.id === o.id)).map(m => ({ id: m.id, at: m.created_at, message: m, offer: null as ReactNode })),
    ...(offers ?? []).map(o => ({ id: o.id, at: o.at, offer: o.content, message: null })),
  ].sort((a, b) => a.at.localeCompare(b.at));
  const parentRefresh = offers !== undefined;
  useEffect(() => {
    if (parentRefresh) return;
    let active = true;
    const check = () => {
      if (document.visibilityState !== "visible") return;
      void api<{ messages: MessageRow[] }>("GET", `${endpoint}/message`)
        .then(data => { if (active) setUpdates(data.messages); }).catch(() => {});
    };
    const timer = window.setInterval(check, 20000);
    document.addEventListener("visibilitychange", check);
    return () => { active = false; window.clearInterval(timer); document.removeEventListener("visibilitychange", check); };
  }, [endpoint, parentRefresh]);
  useEffect(() => {
    const log = logRef.current;
    if (log && followLatest.current) log.scrollTop = log.scrollHeight;
    if (!log || kind !== "hotel" || !latest) return;
    let visible = false, pending = false, done = false, active = true;
    const read = async () => {
      if (!visible || document.hidden || pending || done) return;
      pending = true;
      try {
        await api("POST", `${endpoint}/read-messages`, { messageId: latest });
        done = true;
        window.dispatchEvent(new Event("partner-chat-updated"));
      } catch { /* Retry while this conversation remains visible. */ }
      finally { pending = false; }
    };
    const observer = new IntersectionObserver(([entry]) => { if (active) { visible = entry.isIntersecting; void read(); } });
    observer.observe(log);
    const retry = window.setInterval(read, 20000);
    document.addEventListener("visibilitychange", read);
    return () => { active = false; observer.disconnect(); clearInterval(retry); document.removeEventListener("visibilitychange", read); };
  }, [kind, endpoint, latest]);
  const post = async () => {
    setBusy(true); setErr(null); setMailNote("");
    try {
      const f = fileRef.current?.files?.[0];
      const attachment = f ? await uploadCaseFile(kind, caseId, f) : null;
      const { mails = [] } = await api<{ mails?: { outcome: string }[] }>("POST", `${endpoint}/message`, { body, visibility, attachment, noReply });
      if (kind === "ops" && visibility !== "internal") {
        if (!mails.length || mails.some(m => m.outcome === "unconfigured")) {
          setMailNote(tx("投稿しました。通知先またはメール配信が未設定です。", "Message posted. Email notifications are not configured.", "Mensaje publicado. Las notificaciones por correo no están configuradas."));
        } else if (mails.some(m => m.outcome === "failed")) {
          setMailNote(tx("投稿しました。一部のメール通知を送信できませんでした。", "Message posted. Some email notifications could not be sent.", "Mensaje publicado. Algunos avisos por correo no se pudieron enviar."));
        } else if (mails.some(m => m.outcome === "blocked")) {
          setMailNote(tx("投稿しました。検証環境の送信制限により、一部のメール通知を省略しました。", "Message posted. The staging recipient list limits email notifications.", "Mensaje publicado. La lista de destinatarios del entorno de pruebas limita los avisos por correo."));
        }
      }
      followLatest.current = true;
      setBody(""); setNoReply(false); setFilename(""); setHasFile(false); if (fileRef.current) fileRef.current.value = "";
      await onPosted();
    } catch (e) { setErr(errorText(e)); } finally { setBusy(false); }
  };
  const M = t().cases.thread, S = t().status, C = t().common;
  const clock = new Intl.DateTimeFormat(portalLang(), { timeZone: "Asia/Tokyo", hour: "2-digit", minute: "2-digit" });
  const messageText = (m: MessageRow) => {
    if (m.author_kind === "system" && m.id.startsWith("quote-shared:")) return tx("見積もりが届きました。","Quote shared.","Nuevo presupuesto.");
    if (m.author_kind !== "system" || !m.id.startsWith("booking-confirmed:")) return m.body;
    const { amount, date, time, guests } = JSON.parse(m.body) as { amount: number | null; date: string | null; time: string | null; guests: number | null };
    const details = [date, time, guests == null ? null : tx(`${guests}名`, `${guests} guests`, `${guests} personas`)].filter(Boolean).join(" · ");
    const status = amount !== null
      ? tx(`予約が確定しました。登録済みカードに ${yen(amount)} を請求しました。`, `Booking confirmed. ${yen(amount)} was charged to the registered card.`, `Reserva confirmada. Se cobraron ${yen(amount)} en la tarjeta registrada.`)
      : tx("予約が確定しました。", "The booking is confirmed.", "La reserva está confirmada.");
    return [status, details].filter(Boolean).join("\n");
  };
  return (
    <div className="pt-thread">
      <div className={timeline.length ? "pt-chat-scroll" : "pt-chat-scroll pt-chat-idle"} ref={logRef} onScroll={e => { const el=e.currentTarget; followLatest.current=el.scrollHeight-el.scrollTop-el.clientHeight < 40; }} role="log" aria-label={tx("案件チャット", "Case chat", "Chat del caso")}>
        {timeline.length === 0 && <p className="pt-chat-empty">{kind === "hotel" ? tx("この体験について、日程や条件をサポートに相談できます。", "Ask support about dates or terms for this experience.", "Consulte las fechas o condiciones con soporte.") : M.none}</p>}
        {timeline.map(({id, at, message: m, offer}, index) => (
        <Fragment key={id}>
        {(index === 0 || jst(timeline[index - 1].at, false) !== jst(at, false)) &&
          <time className="pt-chat-date" dateTime={at}>{jst(at, false)}</time>}
        {m ? <div data-grouped={kind === "hotel" && m.author_kind !== "system" && timeline[index+1]?.message?.author_kind === m.author_kind && timeline[index+1]?.message?.author_email === m.author_email && Math.abs(Date.parse(timeline[index+1].at)-Date.parse(at)) < 60000 || undefined} className={`pt-msg pt-msg-${m.author_kind}${m.visibility === "internal" ? " pt-msg-internal" : ""}`}>
          <div className="pt-chat-byline"><strong>{m.author_kind === "system" ? M.system : m.author_name || (m.author_kind === "partner" ? M.partner : tx("KAMEHAMEサポート", "KAMEHAME Support", "Soporte KAMEHAME"))}</strong><time dateTime={m.created_at} title={jst(m.created_at)}>{clock.format(new Date(m.created_at))}</time>
            {kind === "ops" && m.author_email && <span>{m.author_email}</span>}
            {(kind === "ops" || m.visibility === "customer") && <Badge tone={m.visibility === "internal" ? "bad" : "info"}>{label(S.visibility, m.visibility)}</Badge>}
          </div>
          {m.body && <p className="pt-chat-body">{messageText(m)}</p>}
          {m.attachment_key && <p className="pt-small" style={{ margin: 0 }}>📎 <a href={`/api/portal/${kind}/case-file?key=${encodeURIComponent(m.attachment_key)}`} target="_blank" rel="noreferrer">{m.attachment_name}</a>{m.attachment_size ? <span className="pt-muted">（{Math.round(m.attachment_size / 1024)} KB）</span> : null}</p>}
        </div> : offer}
        </Fragment>
      ))}</div>
      {kind === "hotel" ? <div className="pt-partner-composer">
        <div className="pt-chat-suggestions">{[
          tx("人数を変更したい", "Change group size", "Cambiar el número de personas"),
          tx("日程を相談したい", "Discuss dates", "Consultar fechas"),
          tx("お客様からの回答", "Guest response", "Respuesta del cliente"),
        ].map(prompt => <button type="button" key={prompt} disabled={busy} onClick={() => { setBody(v => v ? v + "\n" + prompt : prompt); inputRef.current?.focus(); }}>{prompt}</button>)}</div>
        <div className="pt-chat-input-bar">
          <label className="pt-chat-attach" title={M.attach}><Paperclip size={21}/><input ref={fileRef} aria-label={M.attach} type="file" disabled={busy} accept="application/pdf,image/*,text/plain" onChange={e => { const file=e.target.files?.[0]; setFilename(file?.name ?? ""); setHasFile(!!file); }}/></label>
          <textarea rows={1} ref={inputRef} aria-label={tx("メッセージ","Message","Mensaje")} placeholder={tx("メッセージを入力","Write a message","Escribe un mensaje")} value={body} disabled={busy}
            onChange={e => setBody(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && e.nativeEvent.keyCode !== 229) { e.preventDefault(); if (!busy && (body.trim() || hasFile)) void post(); } }}/>
          <button type="button" className="pt-chat-send" aria-label={C.send} disabled={busy || (!body.trim() && !hasFile)} onClick={() => void post()}><Send size={19}/></button>
        </div>
        {filename && <small>{filename}</small>}
        <label className="pt-no-reply"><input type="checkbox" checked={noReply} disabled={busy} onChange={e=>setNoReply(e.target.checked)}/>{tx("返信不要","No reply needed","No requiere respuesta")}</label>
        <small>{M.attach} · {tx("Enterで送信、Shift+Enterで改行", "Enter to send, Shift+Enter for a new line", "Enter para enviar, Shift+Enter para otra línea")}</small>
      </div> : <div className="pt-form">
        <Field label="CSからのメッセージ"><textarea rows={2} disabled={busy} value={body} onChange={e => setBody(e.target.value)} placeholder={M.composePhOps}/></Field>
        {kind === "ops" && <Field label={M.visibility}>
          <select disabled={busy} value={visibility} onChange={(e) => setVisibility(e.target.value as MessageRow["visibility"])}>
            <option value="internal">{M.visInternal}</option>
            <option value="partner">{M.visPartner}</option>
            <option value="customer">お客様向け資料</option>
          </select>
        </Field>}
        <div className="pt-chat-controls">
          <label className="pt-chat-attach"><Paperclip size={16}/><span>{filename || M.attach}</span>
            <input type="file" disabled={busy} ref={fileRef} accept="application/pdf,image/*,text/plain" onChange={(e) => { const file = e.target.files?.[0]; setHasFile(!!file); setFilename(file?.name ?? ""); }}/>
          </label>
          <Button disabled={busy || (!body.trim() && !hasFile)} onClick={() => void post()}><Send size={16} aria-hidden="true"/><span>{busy ? C.sending : C.send}</span></Button>
        </div>
      </div>}
      {mailNote && <p className="pt-chat-receipt" role="status">{mailNote}</p>}
      {err && <Notice tone="bad">{err}</Notice>}
    </div>
  );
}

/** The ledger side of the case, read-only: the reservation, the payment and the commission entry. */
export function CaseLedger({ d, kind }: { d: CaseDetail; kind: Kind }) {
  const K = t().cases, S = t().status;
  if (!d.reservation) return <p className="pt-small pt-muted">{K.ledgerNote}</p>;
  const r = d.reservation, e = d.entry;
  if (kind === "hotel") {
    const offer = d.quotes.find(q => q.status === "paid" || q.status === "shared");
    return <dl className="pt-kv pt-payment-facts">
      <dt>{tx("予約番号", "Booking number", "Número de reserva")}</dt><dd>{r.hotel_ref ?? "—"}</dd>
      <dt>{tx("決済状況", "Payment status", "Estado del pago")}</dt><dd>{label(S.payment, r.payment_status)} {r.amount_status === "pending" && <Badge tone="warn">{K.amountCheck}</Badge>}</dd>
      {offer && <><dt>{tx("提示金額（税込）", "Offer incl. tax", "Importe con impuestos")}</dt><dd>{yen(offer.totalJpy)}</dd></>}
      {e && ["paid", "partially_refunded", "refunded"].includes(r.payment_status) && <><dt>{tx("コミッション（税込目安）", "Est. commission incl. tax", "Comisión aprox. con impuestos")}</dt><dd><strong>{yen(e.commission_gross_jpy ?? e.commission_net_jpy + taxOnTotal(e.commission_net_jpy,1000))}</strong> · {pct(e.rate_bp)}</dd>
      <dt>{tx("精算状況", "Settlement status", "Estado de liquidación")}</dt><dd>{label(S.entry, e.status)}{e.hold_reason && ` · ${e.hold_reason.split(",").map(h => label(S.hold,h)).join("、")}`}</dd></>}
    </dl>;
  }
  return (
    <dl className="pt-kv">
      <dt>{K.reservation}</dt><dd>{r.hotel_ref ?? "—"} · {label(S.reservation, r.status)} · {label(S.payment, r.payment_status)}{r.amount_status === "pending" ? <Badge tone="warn">{K.amountCheck}</Badge> : null}{kind === "ops" && <> · <a href={`/ops/reservations/${r.id}/`}>台帳を開く</a></>}</dd>
      {e && <><dt>{K.commission}</dt><dd>{K.ledgerRow(yen(e.base_net_jpy), pct(e.rate_bp), yen(e.commission_net_jpy))} · {label(S.entry, e.status)}{e.hold_reason ? <span className="pt-muted">（{e.hold_reason.split(",").map((h) => label(S.hold, h)).join(", ")}）</span> : null}</dd></>}
    </dl>
  );
}
