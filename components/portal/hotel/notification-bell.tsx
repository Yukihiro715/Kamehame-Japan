"use client";
import Link from "next/link";
import { Bell } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { tx } from "../i18n";
import { api, errorText } from "../client";
import type { PartnerNotice } from "@/lib/portal/notifications";
import { chatPath, usePortalFeed } from "./chat-inbox-data";

export function NotificationBell({ site, onCount }: { site: string; onCount:(count:number)=>void }) {
  const [offset, setOffset] = useState(0);
  const [readError, setReadError] = useState("");
  const pathBase = `hotel/notifications?hotel=${encodeURIComponent(site)}`;
  const { data, error, retry } = usePortalFeed<{ rows: PartnerNotice[]; total: number; unreadChats?:number }>(pathBase + "&offset=" + offset);
  useEffect(()=>{ onCount(data?.unreadChats ?? 0); },[data?.unreadChats,onCount]);
  const kinds = {
    announcement: tx("運営からのお知らせ", "Announcement", "Aviso"),
    message: tx("新着メッセージ", "New message", "Nuevo mensaje"),
    quote: tx("見積もりが届きました", "New quote", "Nuevo presupuesto"),
    confirmation: tx("予約が確定しました", "Booking confirmed", "Reserva confirmada"),
    payment: tx("決済が完了しました", "Payment completed", "Pago completado"),
    update: tx("予約情報の更新", "Booking update", "Actualización de reserva"),
  };
  async function markRead(id: string) {
    try {
      await api("POST", `hotel/notifications/${encodeURIComponent(id)}/read?hotel=${encodeURIComponent(site)}`, {});
      setReadError(""); setOffset(0); retry();
    } catch (e) { setReadError(errorText(e)); }
  }
  const count = data?.total ?? 0;
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const path = usePathname();
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt !== null && openAt === path;
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpenAt(null); };
    const escape = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpenAt(null); trigger.current?.focus(); } };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); };
  }, [open]);
  const label = tx("通知", "Notifications", "Notificaciones");
  return <div className="pt-chat-bell" ref={root} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpenAt(null); }}>
    <button type="button" ref={trigger} aria-expanded={open} aria-label={count ? tx(`通知（未読${count}件）`, `Notifications (${count} unread)`, `Notificaciones (${count} sin leer)`) : label} title={label} onClick={() => { setOffset(0); setReadError(""); setOpenAt(open ? null : path); }}>
      <Bell size={20}/>{count > 0 && <b>{count > 99 ? "99+" : count}</b>}
    </button>
    {open && <section className="pt-chat-notifications">
      <strong>{label}</strong>
      {data?.rows.map(n => n.kind === "announcement" ? <details key={"notice:" + n.id}>
        <summary><small>{kinds.announcement}</small><b>{n.title}</b></summary>
        <p>{n.detail}</p><button type="button" onClick={() => void markRead(n.id)}>{tx("確認しました", "Mark as read", "Marcar como leído")}</button>
      </details> : <Link href={chatPath(n.id)} key={"case:" + n.id} onClick={() => setOpenAt(null)}>
        <b>{kinds[n.kind]}</b><span>{n.title} · {n.detail}</span>
      </Link>)}
      {!count && <p>{error || (!data ? tx("読み込み中…", "Loading…", "Cargando…") : tx("新しい通知はありません。", "No new notifications.", "No hay notificaciones nuevas."))}</p>}
      {readError && <p role="alert">{readError}</p>}
      {(offset > 0 || count > 8) && <div className="pt-row">
        {offset > 0 && <button type="button" onClick={() => setOffset(offset - 8)}>{tx("前へ","Previous","Anterior")}</button>}
        {offset + 8 < count && <button type="button" onClick={() => setOffset(offset + 8)}>{tx("次へ","Next","Siguiente")}</button>}
      </div>}
    </section>}
  </div>;
}
