"use client";

import { caseCommissionGross, CASE_COMMISSION_BP, taxOnTotal } from "@/lib/referral/money";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ProductTitleLink } from "./product-title-link";
import { ArrowLeft, Search } from "lucide-react";
import { usePortal } from "../shell";
import { partnerAccess } from "../partner-access";
import { api, errorText, jst, pct, yen, PortalError } from "../client";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { ChatCaseActions } from "./chat-case-actions";
import { caseParty, CaseMessages, QuoteCard, bookingTone, paymentTone, type CaseDetail } from "../case-common";
import { Badge, Button, Loading, Notice } from "../ui";
import { AgencyProposal } from "./proposal";
import { WholesaleCardPayment } from "./wholesale-card-payment";
import { label, t, tx } from "../i18n";
import { partnerStage, stageLabel } from "./case-stage";
import { chatPath, useInboxPage } from "./chat-inbox-data";

export function PartnerChats() {
  const { id: caseId } = useParams<{ id?: string }>();
  const { hotel, me } = usePortal();
  if (!hotel || !partnerAccess(hotel, me.memberships).cases) return <Notice>{tx("案件チャットの閲覧権限が必要です。", "Case access is required.", "Se requiere acceso al caso.")}</Notice>;
  return <ChatWorkspace key={hotel.id} site={hotel.id} selected={caseId}/>;
}
function ChatWorkspace({ site, selected }: { site: string; selected?: string }) {
  const router = useRouter();
  const listView = useSearchParams().get("view") === "list";
  const [filter,setFilter] = useState("all"), [search,setSearch] = useState(""), [page,setPage] = useState(0);
  const limit = 30, unread = filter === "unread";
  const { data, error, retry } = useInboxPage(site, unread, limit, page * limit, search, filter === "waiting");
  const first = data?.rows[0]?.id;
  useEffect(() => {
    if (!selected && !listView && first) router.replace(chatPath(first), { scroll: false });
  }, [selected, listView, first, router]);
  return <div className="pt-chat-panes" data-selected={selected ? "yes" : "no"}><section className="pt-inbox">
    <h2>{tx("チャット","Chats","Chats")}</h2>
    <label className="pt-chat-search"><Search size={16}/><input type="search" maxLength={120} aria-label={tx("会話を検索","Search chats","Buscar chats")} placeholder={tx("お客様名・案件番号で検索","Guest or case number","Cliente o número de caso")} value={search} onChange={e => { setSearch(e.target.value); setPage(0); }}/></label>
    <div className="pt-inbox-filters">{Object.entries({all:tx("すべて","All","Todos"),unread:tx("未読","Unread","Sin leer"),waiting:tx("サポート確認中","Awaiting support","Esperando a soporte")}).map(([key,name]) => <button key={key} type="button" aria-pressed={filter === key} onClick={() => { setFilter(key); setPage(0); }}>{name}{data?.counts ? " " + data.counts[key] : ""}</button>)}</div>
    {error ? <><Notice tone="bad">{error}</Notice><Button small onClick={retry}>{tx("再読み込み", "Try again", "Reintentar")}</Button></> : !data ? <Loading/> : <>
      <div className="pt-inbox-rows">{data.rows.map(r => <Link className="pt-inbox-row" aria-current={selected === r.id ? "page" : undefined} key={r.id} href={chatPath(r.id)}>

        <span className="pt-inbox-copy"><strong>{r.guest} {r.unread && <small className="pt-unread-label">{tx("未読","Unread","Sin leer")} {r.unreadCount}</small>}</strong>
          <span>{tx(r.title, r.titleEn, r.titleEn)} · {r.ref}</span>
          <small>{r.authorName ? r.authorName + " · " : r.author === "partner" && tx("パートナー：", "Partner · ", "Socio · ")}{r.preview || r.attachment || tx("予約に関するお知らせ", "Booking update", "Actualización de reserva")}</small>{r.waiting && <small className="pt-waiting-tag">{tx("サポート確認中","Awaiting support","Esperando a soporte")}</small>}</span>
        <time dateTime={r.sentAt}>{jst(r.sentAt,false)}</time>
      </Link>)}
      {!data.rows.length && <p className="pt-empty">{unread ? tx("未読のチャットはありません。", "You’re all caught up.", "No hay chats sin leer.") : tx("該当する会話はありません。", "No matching conversations.", "No hay conversaciones coincidentes.")}</p>}</div>
      {(page > 0 || data.total > limit) && <div className="pt-row"><Button small kind="secondary" disabled={page === 0} onClick={() => setPage(page - 1)}>{tx("前へ","Previous","Anterior")}</Button><Button small kind="secondary" disabled={(page + 1) * limit >= data.total} onClick={() => setPage(page + 1)}>{tx("次へ","Next","Siguiente")}</Button></div>}
    </>}
  </section>
    {selected ? <Thread key={selected} site={site} id={selected}/> : !listView && first ? <Loading/> : null}
  </div>;
}

interface ThreadData extends CaseDetail { meetingInstructions?: string; guest: string; ref: string; title: string; titleEn: string }
function Thread({ site, id }: { site: string; id: string }) {
  const { lang } = usePortal();
  const [data, setData] = useState<ThreadData>(), [error, setError] = useState("");
  const [missing,setMissing] = useState(false);
  const requestState = useRef({ sequence: 0 });
  const [showDetails,setShowDetails] = useState(false);
  const reload = useCallback(async () => {
    const request = ++requestState.current.sequence;
    try {
      const result = await api<ThreadData>("GET", `hotel/chats/${encodeURIComponent(id)}?hotel=${encodeURIComponent(site)}`);
      if (request === requestState.current.sequence) { setData(result); setError(""); setMissing(false); }
    } catch (e) {
      if (request !== requestState.current.sequence) return;
      if (e instanceof PortalError && [401,403,404].includes(e.status)) setData(undefined);
      setMissing(e instanceof PortalError && (e.status === 403 || e.status === 404));
      setError(errorText(e));
    }
  }, [id, site]);
  useEffect(() => {
    const state = requestState.current;
    const refresh = () => { if (!document.hidden) void reload(); };
    const initial = window.setTimeout(refresh, 0);
    const timer = window.setInterval(refresh, 20000);
    document.addEventListener("visibilitychange", refresh);
    return () => { state.sequence++; clearTimeout(initial); clearInterval(timer); document.removeEventListener("visibilitychange", refresh); };
  }, [reload]);
  const active = data?.quotes.find(q => ["shared","paid"].includes(q.status));
  if (missing) return <section className="pt-empty"><p>{tx("この会話を開けません。チャット一覧から会話を選んでください。","This conversation is unavailable. Choose a chat from the list.","Esta conversación no está disponible.")}</p><Link href="/partner/chats/?view=list">{t().nav.chats}</Link></section>;
  if (!data) return error ? <div><Notice tone="bad">{error}</Notice><Button onClick={reload}>{tx("再読み込み","Retry","Reintentar")}</Button></div> : <Loading/>;
  const c = data.case;
  const settled = ["paid","partially_refunded","refunded"].includes(data.reservation?.payment_status ?? "");
  const amount = settled && data.entry ? data.entry.commission_gross_jpy ?? data.entry.commission_net_jpy + taxOnTotal(data.entry.commission_net_jpy,1000) : active ? caseCommissionGross(active.totalJpy) : null;
  const changes = [
    ...data.messages.filter(m => m.author_kind === "system" && (m.id.startsWith("case-change:") || m.id.startsWith("booking-confirmed:")))
      .map(m => ({id:m.id, at:m.created_at, text:m.id.startsWith("booking-confirmed:") ? tx("予約確定","Booking confirmed","Reserva confirmada") : m.body})),
    ...data.quotes.flatMap(q => [
      ...(q.sharedAt ? [{ id:"shared:"+q.id, at:q.sharedAt, text:tx("見積もりを提示", "Quote shared", "Presupuesto compartido") }] : []),
      ...(q.paidAt ? [{ id:"paid:"+q.id, at:q.paidAt, text:tx(`${yen(q.totalJpy)} 決済済み`, `${yen(q.totalJpy)} paid`, `${yen(q.totalJpy)} pagados`) }] : []),
    ]),
    {id:"created", at:c.created_at, text:tx("案件を作成","Case opened","Caso creado")},
  ].sort((a,b) => b.at.localeCompare(a.at));
  const status = stageLabel(partnerStage(c.displayStatus, active?.authorization?.status === "requires_capture" && !active.authorization.expired));
  const payment = data.reservation?.payment_status ?? (active?.status === "paid" ? "paid" : "unpaid");
  const day = data.reservation?.experience_date || c.preferred_date;
  const productTitle = tx(data.title,data.titleEn,data.titleEn);
  return <>
    <section className="pt-conversation pt-support-chat">
      <header><span className="pt-support-avatar" aria-hidden="true">K</span><div><h1>{data.guest}</h1><p>{tx("KAMEHAMEサポートとのチャット","KAMEHAME Support","Soporte KAMEHAME")}</p></div>
        <Link className="pt-mobile-chat-control" href="/partner/chats/?view=list"><ArrowLeft size={14}/>{tx("一覧","Chats","Chats")}</Link>
        <button className="pt-mobile-conditions" aria-expanded={showDetails} onClick={() => setShowDetails(!showDetails)}>{tx("案件条件","Case details","Condiciones")}</button>
      </header>
      {error && <Notice tone="bad">{error}</Notice>}
      <PartnerThreadMessages id={id} data={data} reload={reload}/>
    </section>
    <aside className="pt-chat-facts" data-open={showDetails}>
      <div className="pt-chat-facts-header"><small>{data.ref}</small><h2>{data.publicPath ? <ProductTitleLink href={`/${lang}/${data.publicPath}/`} title={productTitle}/> : productTitle}</h2>
      <Link className="pt-btn pt-btn-secondary pt-btn-small" href={`/partner/cases/${encodeURIComponent(id)}/`}>{tx("案件を開く","Open case","Abrir caso")}</Link></div>
      <dl>
        <div><dt>{tx("予約ステータス","Booking status","Estado de reserva")}</dt><dd><Badge tone={bookingTone(c.displayStatus)}>{status}</Badge></dd></div>
        <div><dt>{tx("日程","Date","Fecha")}</dt><dd className="pt-chat-date-value">{day && <time dateTime={day}>{day.replaceAll("-", "/")}</time>} {c.time_pref && <span>{c.time_pref}</span>}{!day && !c.time_pref && "—"}</dd></div>
      </dl>
      <ChatCaseActions d={data} reload={reload}/>
      <dl>{[
        [tx("人数","Guests","Personas"),caseParty(c) == null ? null : String(caseParty(c))],
        [tx("お客様","Guest","Cliente"),data.guest],
        [tx("集合場所・当日の案内","Meeting / arrival details","Encuentro / indicaciones"),c.extra.pickup || data.meetingInstructions || tx("未定","To be confirmed","Por confirmar")],
        [tx("食事制限・ご希望","Dietary and other requests","Dieta y solicitudes"),c.requirements || tx("記載なし","Not specified","Sin indicaciones")],
        [tx("合計金額（税込）","Total incl. tax","Total con impuestos"),yen(active?.totalJpy)],
        ...(amount == null ? [] : [[tx("コミッション","Commission","Comisión"), yen(amount) + "（" + pct(CASE_COMMISSION_BP) + "）"]]),
      ].map(([key,value]) => <div key={key}><dt>{key}</dt><dd>{value || "—"}</dd></div>)}
        <div><dt>{tx("支払状況","Payment","Pago")}</dt><dd><Badge tone={paymentTone(payment)}>{label(t().status.payment,payment)}</Badge></dd></div>
      </dl>
      <h3>{tx("変更履歴","Change history","Historial")}</h3>
      <ol className="pt-chat-history">{changes.map(change => <li key={change.id}><time>{jst(change.at)}</time>{change.text}</li>)}</ol>
      <button className="pt-mobile-conditions" onClick={() => setShowDetails(false)}>{tx("会話に戻る","Back to chat","Volver al chat")}</button>
    </aside>
  </>;
}

export function PartnerThreadMessages({id,data,reload}: {id:string; data:CaseDetail; reload:()=>Promise<void>}) {
  const {lang} = usePortal();
  const active = data.quotes.find(q => ["shared","paid"].includes(q.status));
  const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo" }).format(new Date());
  const offers = data.quotes.filter(q => q.sharedAt).map(q => {
    const current = q.id === active?.id;
    const canPay = current && q.status === "shared" && q.paymentMode === "stripe" && (!q.validUntil || q.validUntil >= today)
      && !!data.case.agency_pays && !["paid","confirmed","performed","cancelled","unavailable"].includes(data.case.displayStatus);
    return { id: "quote-shared:" + q.id, at: q.sharedAt!, content: <article className="pt-chat-offer">
      <h3>{tx("サポートからの見積もり", "Quote from support", "Presupuesto de soporte")}</h3>
      <QuoteCard kind="hotel" q={q}/>
      {canPay && <WholesaleCardPayment caseId={id} quote={q} manual={!q.hasCheckoutSession} enabled={!!data.cardAuthorizations || !!q.hasCheckoutSession} reload={reload}/>}
      {current && !!data.case.agency_pays && <details><summary className="pt-btn pt-btn-secondary">{tx("お客様向け提案書を作成", "Create guest proposal", "Crear propuesta para el cliente")}</summary><AgencyProposal c={data.case} q={q} en={lang === "en"}/></details>}
    </article> };
  });
  return <CaseMessages kind="hotel" caseId={id} messages={data.messages} offers={offers} onPosted={reload}/>;
}
