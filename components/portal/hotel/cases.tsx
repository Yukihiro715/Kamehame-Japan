"use client";

import { caseCommissionGross } from "@/lib/referral/money";
import {guideLanguages, sourceLabels} from "@/lib/portal/guide-rules";
import { Fragment, useEffect, useState } from "react";
import { ChevronDown, ChevronRight, MessageCircle, Plus, Search } from "lucide-react";
import { ProductTitleLink } from "./product-title-link";
import { PortalDialog } from "../help";
import { useRouter, useSearchParams } from "next/navigation";
import { partnerStage, stageLabel } from "./case-stage";
import { localDemoCases, type LocalDemoCase } from "./demo-cases";
import Link from "next/link";
import { api, errorText, jst, yen } from "../client";
import { label, t, tx } from "../i18n";
import { usePortal } from "../shell";
import { partnerAccess } from "../partner-access";
import { bookingTone, paymentTone } from "../case-common";
import { Badge, Button, Loading, Notice } from "../ui";
import type { HotelReservationRow } from "@/lib/portal/metrics";

type Case = {
  id: string;
  experienceSlug?: string;
  publicRef: string;
  partnerRef: string | null;
  customerName: string;
  customerGroup?: string | null;
  customerContact?: string;
  hotelRef?: string;
  experienceTitle: string;
  experienceTitleEn: string;
  preferredDate: string | null;
  status: string;
  paymentStatus?: string;
  commissionGross?: number | null;
  unread?: boolean;
  authorized?: boolean;
  createdAt?: string;
  updatedAt: string;
  assignee?: string | null;
  assigneeName?: string | null;
  totalJpy: number | null;
};
type Tab = "all" | "attention" | "open" | "confirmed";
type Item = {
  /** Guest grouping key: the case's customer group, else the booking reference. */
  group: string;
  slug?: string;
  caseId?: string;
  sample?: LocalDemoCase;
  assigneeEmail?: string | null;
  customer: string;
  ref: string;
  title: string;
  day: string | null;
  status: string;
  statusCode: string;
  paymentCode: string;
  confirmed: boolean;
  attention?: boolean;
  unread?: boolean;
  open: boolean;
  href: string;
  source: string;
  created:string;
  updated: string;
  payment: string;
  amount: number | null;
  commission: number | null;
  assignee?: string | null;
  partnerRef?: string | null;
};
const PAGE = 20;

async function pages<T>(path: string) {
  const rows: T[] = [];
  while (true) {
    const page = await api<{ rows: T[]; total: number }>("GET", path + "&limit=100&offset=" + rows.length);
    rows.push(...page.rows);
    if (!page.rows.length || rows.length >= page.total) return rows;
  }
}

/** Case management as one table: every partner request and referral booking,
 *  newest first, with the detail opening in a dialog. */
export function HotelCases() {
  const { hotel, me, lang } = usePortal(), en = lang !== "ja", access = partnerAccess(hotel, me.memberships);
  const router = useRouter();
  const query = useSearchParams();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const tab = query.get("tab") ?? "all";
  const [search, setSearch] = useState(""), [page, setPage] = useState(0);
  const [data, setData] = useState<{ cases: Case[]; reservations: HotelReservationRow[] } | null>(null);
  const [catalog, setCatalog] = useState<Record<string, { img: string; city: string }>>({});
  const [demoRows, setDemoRows] = useState<LocalDemoCase[]>([]);
  const [selected, setSelected] = useState<Item | null>(null);
  const [linkedId, setLinkedId] = useState("");
  const [err, setErr] = useState(""), [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!hotel) return;
    let live = true;
    const legacy = new URLSearchParams(window.location.search);
    if (!me.demo && legacy.get("case")) { router.replace(`/partner/cases/${encodeURIComponent(legacy.get("case")!)}/`); return; }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- demo cases live in this tab's storage, read after mount
    setLinkedId(me.demo ? legacy.get("demo") ?? "" : "");
    if (me.demo) setDemoRows(localDemoCases());
    void api<{ experiences: { slug: string; img: string; city: string }[] }>("GET", "hotel/experiences?hotel=" + hotel.id)
      .then((r) => Object.fromEntries(r.experiences.map((x) => [x.slug, x])))
      .then(result => {if(live) setCatalog(result);}).catch(() => {});
    Promise.all([
      access.cases ? pages<Case>("hotel/cases?hotel=" + hotel.id) : Promise.resolve([]),
      pages<HotelReservationRow>("hotel/reservations?hotel=" + hotel.id),
    ])
      .then(([cases, reservations]) => {
        if (!live) return;
        setData({ cases, reservations });
        setErr("");
      })
      .catch((e) => { if (live) setErr(errorText(e)); });
    return () => { live = false; };
  }, [hotel, access.cases, me.demo, retry, router]);
  useEffect(() => {
    if (!hotel || !access.cases || me.demo) return;
    let sequence = 0;
    const refresh = async () => {
      if (document.hidden) return;
      const request = ++sequence;
      try {
        const cases = await pages<Case>("hotel/cases?hotel=" + hotel.id);
        if (request === sequence) setData(previous => previous && { ...previous, cases });
      } catch { /* Keep the last successful list during a temporary connection failure. */ }
    };
    const timer = window.setInterval(refresh, 20000);
    window.addEventListener("partner-chat-updated", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      sequence++;
      clearInterval(timer);
      window.removeEventListener("partner-chat-updated", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [hotel, access.cases, me.demo]);
  if (err) return <><Notice tone="bad">{err}</Notice><Button onClick={() => setRetry(retry + 1)}>{t().common.retry}</Button></>;
  if (!data) return <Loading />;
  const resByRef = new Map(data.reservations.map((r) => [r.hotelRef, r]));
  const items: Item[] = data.cases.map((c) => {
    const r = c.hotelRef ? resByRef.get(c.hotelRef) : undefined;
    if (r) resByRef.delete(r.hotelRef);
    const payment = r?.paymentStatus ?? c.paymentStatus ?? "unpaid";
    const quotedCommission = c.totalJpy == null ? null : caseCommissionGross(c.totalJpy);
    const settledCommission = c.commissionGross ?? r?.commissionGrossRef ?? null;
    const refunded = payment === "refunded" || payment === "partially_refunded";
    return {
      group: c.customerGroup ?? JSON.stringify([c.customerName.normalize("NFKC").trim().toLowerCase(), c.customerContact || ""]),
      slug: c.experienceSlug, caseId: c.id, customer: c.customerName, ref: c.publicRef,
      title: en ? c.experienceTitleEn : c.experienceTitle, day: r?.experienceDate ?? c.preferredDate,
      status: stageLabel(partnerStage(c.status, c.authorized)), payment: c.authorized ? tx("カード与信済み", "Card authorized", "Tarjeta autorizada") : label(t().status.payment, payment),
      statusCode: c.authorized ? "paid" : c.status, paymentCode: c.authorized ? "authorized" : payment,
      confirmed: ["confirmed", "performed"].includes(c.status),
      attention: !!c.unread || ["awaiting_customer", "proposed"].includes(c.status) || (c.status === "awaiting_payment" && !c.authorized),
      unread: c.unread,
      open: ["received", "checking", "proposed", "awaiting_customer", "awaiting_payment", "paid"].includes(c.status),
      href: "/partner/cases/" + c.id + "/", source: tx("代理手配", "Partner request", "Solicitud del socio"), created:c.createdAt ?? c.updatedAt, updated: c.updatedAt,
      amount: c.totalJpy, commission: refunded ? settledCommission : payment === "paid" ? settledCommission ?? quotedCommission : quotedCommission, assignee: c.assigneeName, assigneeEmail: c.assignee, partnerRef: c.partnerRef,
    };
  });
  for (const r of resByRef.values())
    items.push({
      group: r.hotelRef, slug: r.experienceSlug, customer: r.hotelRef, ref: r.hotelRef, title: r.experience, day: r.experienceDate,
      status: r.status === "no_show" ? label(t().status.reservation,r.status) : stageLabel(r.partnerStage ?? partnerStage(r.status)), payment: label(t().status.payment, r.paymentStatus),
      statusCode: r.status, paymentCode: r.paymentStatus,
      confirmed: ["confirmed", "completed"].includes(r.status), open: ["provisional", "arranging"].includes(r.status),
      href: "/partner/reservations/?ref=" + encodeURIComponent(r.hotelRef), source: tx("紹介予約", "Referral booking", "Reserva por recomendación"),
      created:r.createdAt, updated: r.createdAt, amount: r.bookingGross, commission: ["paid", "partially_refunded", "refunded"].includes(r.paymentStatus) ? r.commissionGrossRef : null,
    });
  for (const sample of demoRows)
    items.push({
      group: sample.customerEmail ? JSON.stringify([sample.customerName.trim().toLowerCase(), sample.customerEmail.trim().toLowerCase()]) : sample.id,
      customer: sample.customerName, ref: sample.publicRef, title: en ? sample.experienceTitleEn : sample.experienceTitle,
      day: sample.preferredDate, status: label(t().status.kase, "received"), payment: label(t().status.payment, "unpaid"),
      statusCode: "received", paymentCode: "unpaid",
      confirmed: false, open: true, href: "#" + sample.id, source: tx("デモ案件", "Demo case", "Caso de demostración"), created:sample.updatedAt, updated: sample.updatedAt,
      amount: null, commission: null, slug: sample.experienceSlug, sample,
    });
  const detail = selected ?? (linkedId ? items.find(item => (me.demo ? item.sample?.id : item.caseId) === linkedId) : undefined);
  function hideDetail() {
    if (detail?.caseId) setRetry(n => n + 1);
    setSelected(null); setLinkedId("");
    const url = new URL(window.location.href);
    url.searchParams.delete(me.demo ? "demo" : "case");
    window.history.replaceState(window.history.state, "", url);
  }
  const q = search.trim().toLowerCase();
  const sorted = items.sort((a, b) => b.updated.localeCompare(a.updated));
  const from = query.get("from"), to = query.get("to");
  const inPeriod = (created:string) => {
    if (!from && !to) return true;
    const day = new Intl.DateTimeFormat("sv-SE", {timeZone:"Asia/Tokyo"}).format(new Date(created));
    return (!from || day >= from) && (!to || day <= to);
  };
  const matches = sorted.filter(item => inPeriod(item.created) && [item.customer, item.ref, item.partnerRef, item.title, item.assignee, item.assigneeEmail].join(" ").toLowerCase().includes(q));
  const tabMatches = (k: string, item: Item) => k === "all" || (k === "open" && item.open) || (k === "confirmed" && item.confirmed) || (k === "attention" && item.attention);
  const visible = matches.filter(item => tabMatches(tab,item));
  const addFrom = new Map(sorted.filter(item => item.caseId).map(item => [item.group, item.caseId!]));
  const groupsByKey = new Map<string, { key: string; customer: string; rows: Item[] }>();
  for (const item of visible) {
    const group = groupsByKey.get(item.group);
    if (group) group.rows.push(item);
    else groupsByKey.set(item.group, { key: item.group, customer: item.customer, rows: [item] });
  }
  const groups = [...groupsByKey.values()];
  const pageGroups = groups.slice(page * PAGE, page * PAGE + PAGE);
  const setTab = (k: Tab) => router.replace(k === "all" ? "/partner/cases/" : "/partner/cases/?tab=" + k, {scroll:false});
  const names = {
    all: tx("全件", "All", "Todos"),
    attention: tx("要対応", "Needs attention", "Requiere atención"),
    open: tx("予約確定前", "Before confirmation", "Sin confirmar"),
    confirmed: tx("予約確定", "Confirmed", "Confirmadas"),
  };
  const productUrl = (r: Item) => {
    if (r.slug === "mt-fuji-golf-day") return `/${tx("ja","en","es")}/golf-tours/`;
    const product = r.slug === "golf-bus" ? { img: "/images/golf-bus/hero-wide.webp", city: "" } : r.slug ? catalog[r.slug] : null;
    return product ? `/${tx("ja", "en", "es")}/${product.city ? product.city + "/" : ""}${encodeURIComponent(r.slug!)}/` : null;
  };
  return (
    <>
      <div className="pt-case-toolbar">
        <div className="pt-segments">
          {(["all", "attention", "open", "confirmed"] as const).map((k) => (
            <button key={k} aria-pressed={tab === k} className={tab === k ? "on" : ""} onClick={() => { setTab(k); setPage(0); }}>{names[k]} {matches.filter(item=>tabMatches(k,item)).length}</button>
          ))}
        </div>
        <label className="pt-search pt-case-searchbox">
          <Search aria-hidden="true" size={18} />
          <input type="search" aria-label={tx("案件を検索", "Search cases", "Buscar casos")} placeholder={tx("お客様名・番号・体験名・担当で検索", "Guest, reference, experience or assignee", "Huésped, referencia, experiencia o responsable")} value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} />
        </label>
      </div>
      {(from || to) && <p className="pt-small">{tx("受付日","Received","Recibido")} {from} – {to} <Link href={`/partner/cases/?tab=${encodeURIComponent(tab)}`}>{tx("期間を解除","Clear dates","Quitar fechas")}</Link></p>}
      <p className="pt-small pt-muted" role="status">{t().common.items(visible.length)} · {tx(`${groups.length}名のお客様`, `${groups.length} guests`, `${groups.length} huéspedes`)}{groups.length > PAGE ? ` · ${page * PAGE + 1}–${Math.min(groups.length, (page + 1) * PAGE)}` : ""}</p>
      <div className="pt-case-table-wrap">
        <table className="pt-table pt-case-table pt-guest-cases">
          <thead><tr>
            <th scope="col">{tx("案件番号", "Reference", "Referencia")}</th>
            <th scope="col">{tx("体験", "Experience", "Experiencia")}</th>
            <th scope="col">{tx("実施日", "Date", "Fecha")}</th>
            <th scope="col">{tx("状況", "Status", "Estado")}</th>
            <th scope="col" className="num">{tx("金額（税込）", "Amount (incl. tax)", "Importe con impuestos")}</th>
            <th scope="col"><span className="pt-visually-hidden">{tx("操作", "Actions", "Acciones")}</span></th>
          </tr></thead>
          {!pageGroups.length && <tbody><tr><td colSpan={6} className="pt-empty">{q ? tx("検索条件に一致する案件はありません。","No cases match your search.","No hay coincidencias.") : tab === "attention" ? tx("対応が必要な案件はありません。","No cases need attention.","No hay casos pendientes de atención.") : t().common.empty}</td></tr></tbody>}
          {pageGroups.map((g) => {
            const open = expanded[g.key] ?? (pageGroups.length <= 3 || !!q || tab !== "all");
            const before = addFrom.get(g.key);
            return <tbody key={g.key}>
              <tr className="pt-case-group">
                <th scope="rowgroup" colSpan={6}>
                  <div className="pt-guest-row">
                    <button type="button" className="pt-guest-toggle" aria-expanded={open} onClick={() => setExpanded(old => ({ ...old, [g.key]: !open }))}>
                      {open ? <ChevronDown size={18} aria-hidden="true" /> : <ChevronRight size={18} aria-hidden="true" />}
                      <strong>{g.customer}</strong>
                      <small>{t().common.items(g.rows.length)}</small>
                      {g.rows.some(r => r.attention) && <span className="pt-case-status">{names.attention}</span>}
                      <small>{tx("更新", "Updated", "Actualizado")} <time dateTime={g.rows[0].updated}>{jst(g.rows[0].updated, false)}</time></small>
                    </button>
                    {access.cases && before && <Link className="pt-btn pt-btn-secondary pt-add-experience" href={"/partner/experiences/?previousCase=" + encodeURIComponent(before)}>
                      <Plus size={16} aria-hidden="true" />{tx("体験を追加", "Add experience", "Añadir experiencia")}
                    </Link>}
                  </div>
                </th>
              </tr>
              {open && g.rows.map((r) => {
                const url = productUrl(r);
                return <tr key={r.href + r.ref} className="pt-case-tr">
                  <td className="pt-case-reference"><button type="button" className="pt-case-open" onClick={() => { if (r.caseId) router.push(r.href); else setSelected(r); }}><strong>{r.ref}</strong><small>{r.source}{r.partnerRef ? ` · ${r.partnerRef}` : ""}</small>{r.assignee && <small>{tx("担当", "Assignee", "Responsable")} {r.assignee}</small>}</button></td>
                  <td className="pt-case-experience">{url ? <ProductTitleLink href={url} title={r.title}/> : r.title}</td>
                  <td className="pt-case-date"><span className="pt-nowrap">{r.day?.replaceAll("-", "/") ?? "—"}</span></td>
                  <td className="pt-case-state"><div className="pt-state-pair">
                    <span><span className="pt-visually-hidden">{tx("予約ステータス", "Booking status", "Estado de reserva")} </span><Badge tone={bookingTone(r.statusCode)}>{r.status}</Badge></span>
                    <span><span className="pt-visually-hidden">{tx("支払状況", "Payment status", "Estado del pago")} </span><Badge tone={paymentTone(r.paymentCode)}>{r.payment}</Badge></span>
                  </div></td>
                  <td className="num pt-case-money">{yen(r.amount)}<small>{tx("コミッション", "Commission", "Comisión")} {yen(r.commission)}</small></td>
                  <td className="pt-case-actions-cell"><div className="pt-case-row-actions">{r.caseId && !me.demo && <Link className="pt-row-chat" data-unread={r.unread || undefined} href={`/partner/chats/${encodeURIComponent(r.caseId)}/`}
                    aria-label={r.unread ? tx("未読チャットを開く", "Open unread chat", "Abrir chat sin leer") : tx("チャットを開く", "Open chat", "Abrir chat")}><MessageCircle size={16} aria-hidden="true"/><span>{r.unread ? tx("未読チャット","Unread chat","Chat sin leer") : tx("チャット","Chat","Chat")}</span></Link>}{r.caseId ? <Link className="pt-btn pt-btn-secondary pt-btn-small" href={r.href}>{tx("案件を開く","Open case","Abrir caso")}</Link> : <Button small kind="secondary" onClick={() => { setSelected(r); }}>{tx("案件を開く", "Open case", "Abrir caso")}</Button>}</div></td>
                </tr>;
              })}
            </tbody>;
          })}
        </table>
      </div>
      {groups.length > PAGE && (
        <div className="pt-pagination">
          <span>{page * PAGE + 1}–{Math.min(groups.length, (page + 1) * PAGE)} / {groups.length}</span>
          <Button kind="secondary" small disabled={!page} onClick={() => setPage(page - 1)}>{tx("前へ", "Previous", "Anterior")}</Button>
          <Button kind="secondary" small disabled={(page + 1) * PAGE >= groups.length} onClick={() => setPage(page + 1)}>{tx("次へ", "Next", "Siguiente")}</Button>
        </div>
      )}
      {detail && (
        <PortalDialog className="pt-case-modal pt-case-details" closeInFooter={false} title={detail.caseId ? tx("予約・案件詳細", "Booking details", "Detalle de reserva") : detail.customer} subtitle={detail.caseId ? undefined : [detail.title, detail.day].filter(Boolean).join(" · ")} onClose={hideDetail}>
          {(
            <div className="pt-card">
              {detail.sample ? <DemoCaseFacts sample={detail.sample} item={detail} en={en} /> : <BookingFacts item={detail} demo={me.demo === true} />}
            </div>
          )}
        </PortalDialog>
      )}
    </>
  );
}

/** A referral booking (no partner case): everything the ledger row carries, with the full record linked. */
function BookingFacts({ item, demo }: { item: Item; demo: boolean }) {
  const F = t().cases.facts;
  const rows: [string, string][] = [
    [tx("案件番号", "Reference", "Referencia"), `${item.ref} · ${item.source}${item.partnerRef ? ` · ${F.ref} ${item.partnerRef}` : ""}`],
    [F.customer, item.customer],
    [F.experience, item.title],
    [F.date, item.day || "—"],
    [tx("状態", "Status", "Estado"), item.status],
    [tx("決済", "Payment", "Pago"), item.payment],
    [tx("金額", "Amount", "Importe"), yen(item.amount)],
    [tx("コミッション", "Commission", "Comisión"), item.commission !== null ? yen(item.commission) : "—"],
    [F.assignee, item.assignee || "—"],
    [tx("更新日", "Updated", "Actualizado"), jst(item.updated, true)],
  ];
  return <>
    <dl className="pt-kv">{rows.map(([k, v]) => <Fragment key={k}><dt>{k}</dt><dd>{v}</dd></Fragment>)}</dl>
    <p style={{ marginTop: 12 }}><Link href={item.href}>{tx("予約明細を確認する", "Full booking record", "Registro completo de la reserva")}</Link></p>
    {demo && <Notice>{tx("紹介リンク経由のサンプル予約です。本番アカウントでは、予約明細にお客様の予約内容・決済とコミッションの履歴が表示され、代理予約の案件では見積もり・運営とのメッセージ・お客様への案内文もここで確認できます。", "Sample booking made through your referral link. On a live account the full record shows the guest's booking details, payment and commission history, and for partner requests the quote, the message thread with our operations team and the guest guide.", "Reserva de muestra realizada a través de su enlace de recomendación. En una cuenta real, el registro completo muestra los datos de la reserva del huésped, el historial de pagos y comisiones y, en las solicitudes del socio, el presupuesto, la conversación con nuestro equipo de operaciones y la guía del huésped.")}</Notice>}
  </>;
}

/** The demo keeps registrations in this tab only, so the dialog lists everything the form captured
 *  and says what a real case adds (quotes, the message thread with operations, the guest guide). */
function DemoCaseFacts({ sample, item, en }: { sample: LocalDemoCase; item: Item; en: boolean }) {
  const F = t().cases.facts, S = t().status;
  const rows: [string, string][] = [
    [F.experience, item.title + (sample.area || sample.price ? ` (${[sample.area, sample.price].filter(Boolean).join(" · ")})` : "")],
    [F.date, `${sample.preferredDate || "—"}${sample.timePref ? ` · ${sample.timePref}` : ""}${sample.altDates ? (en ? ` (alternatives: ${sample.altDates.split(",").join(", ")})` : `（代替日: ${sample.altDates.split(",").join("、")}）`) : ""}`],
    [F.guests, sample.guests || "—"],
    [F.lang, sample.guide ? (sample.guide.language ? tx(...guideLanguages[sample.guide.language]) : "—") : label(S.lang, sample.lang ?? "en")],
    [tx("通訳希望","Interpreter requested","Intérprete solicitado"),sample.guide ? (sample.guide.interpreter ? tx(...guideLanguages[sample.guide.interpreterLanguage]) : tx("希望なし","No","No")) : "—"],
    [tx("ガイド手配元","Guide arrangements","Organización del guía"),sample.guide?.source ? tx(...sourceLabels[sample.guide.source]) : tx("未記録","Not recorded","Sin registrar")],
    [F.customer, `${sample.customerName}${sample.customerCountry ? ` (${sample.customerCountry})` : ""}${sample.customerEmail ? ` · ${sample.customerEmail}` : ""}`],
    ...(sample.requirements ? [[F.requirements, sample.requirements] as [string, string]] : []),
    ...Object.entries(sample.extra ?? {}),
    [F.assignee, `${sample.assignee || "—"}${sample.partnerRef ? ` · ${F.ref} ${sample.partnerRef}` : ""}`],
    [tx("予約ステータス", "Booking status", "Estado de reserva"), item.status],
    [tx("支払状況", "Payment status", "Estado del pago"), item.payment],
  ];
  return <>
    <dl className="pt-kv">{rows.map(([k, v]) => <Fragment key={k}><dt>{k}</dt><dd style={{ whiteSpace: "pre-wrap" }}>{v}</dd></Fragment>)}</dl>
    <Notice>{tx("このタブ内に登録したデモ案件です。実際の案件では、ここに運営からの見積もり、手配内容の確認・変更をやりとりするメッセージ、予約・コミッションの状況、予約確定後にお客様へメールで送れる案内文が加わります。", "Demo case registered in this tab. A real case adds the operations team's quote, the message thread for confirming or changing the arrangement, booking and commission status, and the guest guide that can be emailed to the guest once the booking is confirmed.", "Caso de demostración registrado en esta pestaña. Un caso real añade el presupuesto del equipo de operaciones, la conversación para confirmar o cambiar la organización, el estado de la reserva y la comisión, y la guía del huésped que puede enviarse por correo una vez confirmada la reserva.")}</Notice>
  </>;
}
