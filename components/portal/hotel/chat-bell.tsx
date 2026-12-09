"use client";
import Link from "next/link";
import { Bell } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { tx } from "../i18n";
import { chatPath, useInboxPage } from "./chat-inbox-data";

export function ChatBell({ site }: { site: string }) {
  const { data, error } = useInboxPage(site, true, 3);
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
  const label = tx("メッセージ通知", "Message notifications", "Avisos de mensajes");
  return <div className="pt-chat-bell" ref={root} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpenAt(null); }}>
    <button type="button" ref={trigger} aria-expanded={open} aria-label={count ? tx(`未読チャット${count}件`, `${count} unread chats`, `${count} chats sin leer`) : label} title={label} onClick={() => setOpenAt(open ? null : path)}>
      <Bell size={20}/>{count > 0 && <b>{count > 99 ? "99+" : count}</b>}
    </button>
    {open && <section className="pt-chat-notifications">
      <strong>{count ? tx("新着メッセージがあります", "You have new messages", "Tiene mensajes nuevos") : label}</strong>
      {data?.rows.map(r => <Link href={chatPath(r.id)} key={r.id} onClick={() => setOpenAt(null)}><b>{r.guest}</b><span>{tx(r.title,r.titleEn,r.titleEn)}</span></Link>)}
      {!count && <p>{error || (!data ? tx("読み込み中…", "Loading…", "Cargando…") : tx("未読メッセージはありません。", "No unread messages.", "No hay mensajes sin leer."))}</p>}
      <Link className="pt-inbox-all" href="/partner/chats/" onClick={() => setOpenAt(null)}>{tx("チャット一覧を開く", "View all chats", "Ver todos los chats")} →</Link>
    </section>}
  </div>;
}
