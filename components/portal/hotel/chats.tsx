"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ChevronRight, MessageCircle } from "lucide-react";
import { usePortal } from "../shell";
import { partnerAccess } from "../partner-access";
import { api, errorText, jst } from "../client";
import { CaseMessages, type MessageRow } from "../case-common";
import { Button, Card, Loading, Notice } from "../ui";
import { tx } from "../i18n";
import { chatPath, useInboxPage } from "./chat-inbox-data";

export function PartnerChats({ caseId }: { caseId?: string }) {
  const { hotel, me } = usePortal();
  if (!hotel || !partnerAccess(hotel, me.memberships).cases) return <Notice>{tx("案件チャットの閲覧権限が必要です。", "Case access is required.", "Se requiere acceso al caso.")}</Notice>;
  return caseId ? <Thread key={caseId} site={hotel.id} id={caseId}/> : <Inbox site={hotel.id}/>;
}

function Inbox({ site }: { site: string }) {
  const [unread, setUnread] = useState(false), [page, setPage] = useState(0);
  const limit = 30;
  const { data, error, retry } = useInboxPage(site, unread, limit, page * limit);
  return <section className="pt-inbox">
    <div className="pt-inbox-filters">{[false,true].map(value => <button key={String(value)} type="button" aria-pressed={unread === value} onClick={() => { setUnread(value); setPage(0); }}>
      {value ? tx("未読", "Unread", "Sin leer") : tx("すべて", "All", "Todos")}</button>)}</div>
    {error ? <><Notice tone="bad">{error}</Notice><Button small onClick={retry}>{tx("再読み込み", "Try again", "Reintentar")}</Button></> : !data ? <Loading/> : <>
      <div className="pt-inbox-rows">{data.rows.map(r => <Link className="pt-inbox-row" key={r.id} href={chatPath(r.id)}>
        <span className="pt-inbox-icon"><MessageCircle size={20}/></span>
        <span className="pt-inbox-copy"><strong>{r.guest} {r.unread && <small className="pt-unread-label">{tx("未読","Unread","Sin leer")}</small>}</strong>
          <span>{tx(r.title, r.titleEn, r.titleEn)} · {r.ref}</span>
          <small>{r.author === "partner" && tx("パートナー：", "Partner · ", "Socio · ")}{r.preview || r.attachment || tx("予約に関するお知らせ", "Booking update", "Actualización de reserva")}</small></span>
        <time dateTime={r.sentAt}>{jst(r.sentAt)}</time><ChevronRight size={16}/>
      </Link>)}
      {!data.rows.length && <p className="pt-empty">{unread ? tx("未読のチャットはありません。", "You’re all caught up.", "No hay chats sin leer.") : tx("チャットはまだありません。案件詳細からサポートに相談できます。", "No chats yet. Contact support from a booking.", "Aún no hay chats. Contacte con soporte desde una reserva.")}</p>}</div>
      {(page > 0 || data.total > limit) && <div className="pt-row"><Button small kind="secondary" disabled={page === 0} onClick={() => setPage(page - 1)}>{tx("前へ","Previous","Anterior")}</Button><Button small kind="secondary" disabled={(page + 1) * limit >= data.total} onClick={() => setPage(page + 1)}>{tx("次へ","Next","Siguiente")}</Button></div>}
    </>}
  </section>;
}

interface ThreadData { guest: string; ref: string; title: string; titleEn: string; messages: MessageRow[] }
function Thread({ site, id }: { site: string; id: string }) {
  const [data, setData] = useState<ThreadData>(), [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    let active = true;
    api<ThreadData>("GET", `hotel/chats/${encodeURIComponent(id)}?hotel=${encodeURIComponent(site)}`)
      .then(r => { if (active) { setData(r); setError(""); } }).catch(e => { if (active) setError(errorText(e)); });
    return () => { active = false; };
  }, [site, id, revision]);
  return <>
    <Link className="pt-back-to-cases" href="/partner/chats/"><ArrowLeft size={16}/>{tx("チャット一覧に戻る","Back to chats","Volver a chats")}</Link>
    {error ? <><Notice tone="bad">{error}</Notice><Button small onClick={() => setRevision(v => v + 1)}>{tx("再読み込み","Try again","Reintentar")}</Button></> : !data ? <Loading/> : <>
      <header><h1 className="pt-h1">{data.guest}</h1><p>{tx(data.title,data.titleEn,data.titleEn)} · {data.ref}</p><Link className="pt-inline-link" href={`/partner/cases/?case=${encodeURIComponent(id)}`}>{tx("案件を開く","Open case","Abrir caso")} →</Link></header>
      <Card className="pt-support-chat" title={<><MessageCircle size={20}/>{tx("KAMEHAMEサポートとのチャット","Chat with KAMEHAME Support","Chat con soporte KAMEHAME")}</>}>
        <CaseMessages key={id} kind="hotel" caseId={id} messages={data.messages} onPosted={() => setRevision(v => v + 1)}/>
      </Card>
    </>}
  </>;
}
