"use client";

import { Fragment, useEffect, useState } from "react";
import { Search } from "lucide-react";
import { PortalDialog } from "../help";
import { HotelCaseDetail } from "./case-detail";
import { localDemoCases, type LocalDemoCase } from "./demo-cases";
import Link from "next/link";
import { api, errorText, jst, yen } from "../client";
import { label, t } from "../i18n";
import { usePortal } from "../shell";
import { partnerAccess } from "../partner-access";
import { Button, Loading, Notice } from "../ui";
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
  updatedAt: string;
  assignee: string | null;
  totalJpy: number | null;
};
type Tab = "all" | "open" | "paid";
type Item = {
  /** Guest grouping key: the case's customer group, else the booking reference. */
  group: string;
  slug?: string;
  caseId?: string;
  sample?: LocalDemoCase;
  customer: string;
  ref: string;
  title: string;
  day: string | null;
  status: string;
  paid: boolean;
  open: boolean;
  href: string;
  source: string;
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
  const { hotel, me, lang } = usePortal(), en = lang === "en", access = partnerAccess(hotel, me.memberships);
  const [tab, setTab] = useState<Tab>("all"), [search, setSearch] = useState(""), [page, setPage] = useState(0);
  const [data, setData] = useState<{ cases: Case[]; reservations: HotelReservationRow[] } | null>(null);
  const [catalog, setCatalog] = useState<Record<string, { img: string; city: string }>>({});
  const [demoRows, setDemoRows] = useState<LocalDemoCase[]>([]);
  const [selected, setSelected] = useState<Item | null>(null);
  const [demoId, setDemoId] = useState("");
  const [err, setErr] = useState(""), [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!hotel) return;
    let live = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- demo cases live in this tab's storage, read after mount
    if (me.demo) { setDemoRows(localDemoCases()); setDemoId(new URLSearchParams(window.location.search).get("demo") ?? ""); }
    api<{ experiences: { slug: string; img: string; city: string }[] }>("GET", "hotel/experiences?hotel=" + hotel.id)
      .then((r) => { if (live) setCatalog(Object.fromEntries(r.experiences.map((x) => [x.slug, x]))); })
      .catch(() => { if (live) setCatalog({}); });
    Promise.all([access.cases ? pages<Case>("hotel/cases?hotel=" + hotel.id) : Promise.resolve([]), pages<HotelReservationRow>("hotel/reservations?hotel=" + hotel.id)])
      .then(([cases, reservations]) => { if (live) { setData({ cases, reservations }); setErr(""); } })
      .catch((e) => { if (live) setErr(errorText(e)); });
    return () => { live = false; };
  }, [hotel, access.cases, me.demo, retry]);
  if (err) return <><Notice tone="bad">{err}</Notice><Button onClick={() => setRetry(retry + 1)}>{t().common.retry}</Button></>;
  if (!data) return <Loading />;
  const resByRef = new Map(data.reservations.map((r) => [r.hotelRef, r]));
  const items: Item[] = data.cases.map((c) => {
    const r = c.hotelRef ? resByRef.get(c.hotelRef) : undefined;
    if (r) resByRef.delete(r.hotelRef);
    const payment = r?.paymentStatus ?? c.paymentStatus ?? "unpaid";
    return {
      group: c.customerGroup ?? (c.customerContact ? JSON.stringify([c.customerName.trim().toLowerCase(), c.customerContact]) : c.id),
      slug: c.experienceSlug, caseId: c.id, customer: c.customerName, ref: c.publicRef,
      title: en ? c.experienceTitleEn : c.experienceTitle, day: r?.experienceDate ?? c.preferredDate,
      status: label(t().status.kase, c.status), payment: label(t().status.payment, payment),
      paid: ["paid", "partially_refunded"].includes(payment),
      open: ["received", "checking", "proposed", "awaiting_customer", "awaiting_payment", "paid"].includes(c.status),
      href: "/partner/cases/" + c.id + "/", source: en ? "Partner request" : "代理手配", updated: c.updatedAt,
      amount: c.totalJpy, commission: r?.commissionNet ?? null, assignee: c.assignee, partnerRef: c.partnerRef,
    };
  });
  for (const r of resByRef.values())
    items.push({
      group: r.hotelRef, slug: r.experienceSlug, customer: r.hotelRef, ref: r.hotelRef, title: r.experience, day: r.experienceDate,
      status: label(t().status.reservation, r.status), payment: label(t().status.payment, r.paymentStatus),
      paid: ["paid", "partially_refunded"].includes(r.paymentStatus), open: ["provisional", "arranging"].includes(r.status),
      href: "/partner/reservations/?ref=" + encodeURIComponent(r.hotelRef), source: en ? "Referral booking" : "紹介予約",
      updated: r.createdAt, amount: r.bookingGross, commission: r.commissionNet,
    });
  for (const sample of demoRows)
    items.push({
      group: sample.customerEmail ? JSON.stringify([sample.customerName.trim().toLowerCase(), sample.customerEmail.trim().toLowerCase()]) : sample.id,
      customer: sample.customerName, ref: sample.publicRef, title: en ? sample.experienceTitleEn : sample.experienceTitle,
      day: sample.preferredDate, status: label(t().status.kase, "received"), payment: label(t().status.payment, "unpaid"),
      paid: false, open: true, href: "#" + sample.id, source: en ? "Demo case" : "デモ案件", updated: sample.updatedAt,
      amount: null, commission: null, slug: sample.experienceSlug, sample,
    });
  const detail = selected ?? items.find((item) => item.sample?.id === demoId);
  function hideDetail() {
    setSelected(null); setDemoId("");
    if (new URLSearchParams(window.location.search).has("demo")) window.history.replaceState(null, "", window.location.pathname);
  }
  const q = search.trim().toLowerCase();
  const visible = items.sort((a, b) => b.updated.localeCompare(a.updated)).filter((item) =>
    !((tab === "open" && !item.open) || (tab === "paid" && !item.paid)) &&
    [item.customer, item.ref, item.partnerRef, item.title, item.assignee].join(" ").toLowerCase().includes(q));
  // One guest, several experiences: the rows stay together under the guest, newest guest first.
  const groups: { key: string; customer: string; rows: Item[] }[] = [];
  for (const item of visible) {
    const key = item.group;
    const g = groups.find((x) => x.key === key);
    if (g) g.rows.push(item); else groups.push({ key, customer: item.customer, rows: [item] });
  }
  const pageGroups = groups.slice(page * PAGE, page * PAGE + PAGE);
  const pageRows = pageGroups.flatMap((g) => g.rows);
  const names = { all: en ? "All cases" : "全件一覧", open: en ? "In progress" : "調整中案件", paid: en ? "Paid" : "決済済み案件" };
  const productUrl = (r: Item) => {
    const product = r.slug === "golf-bus" ? { img: "/images/golf-bus/hero-wide.webp", city: "" } : r.slug ? catalog[r.slug] : null;
    return product ? `/${en ? "en" : "ja"}/${product.city ? product.city + "/" : ""}${encodeURIComponent(r.slug!)}/` : null;
  };
  return (
    <>
      <div className="pt-case-toolbar">
        <div className="pt-segments">
          {(["all", "open", "paid"] as const).map((k) => (
            <button key={k} aria-pressed={tab === k} className={tab === k ? "on" : ""} onClick={() => { setTab(k); setPage(0); }}>{names[k]}</button>
          ))}
        </div>
        <label className="pt-search pt-case-searchbox">
          <Search aria-hidden="true" size={18} />
          <input type="search" aria-label={en ? "Search cases" : "案件を検索"} placeholder={en ? "Guest, reference, experience or assignee" : "お客様名・番号・体験名・担当で検索"} value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} />
        </label>
      </div>
      <p className="pt-small pt-muted" role="status">{t().common.items(visible.length)} · {en ? `${groups.length} guests` : `${groups.length}名のお客様`}{groups.length > PAGE ? ` · ${page * PAGE + 1}–${Math.min(groups.length, (page + 1) * PAGE)}` : ""}</p>
      <div className="pt-table-wrap pt-case-table-wrap">
        <table className="pt-table pt-case-table">
          <thead><tr>
            <th>{en ? "Updated" : "更新日"}</th>
            <th>{en ? "Reference" : "案件番号"}</th>
            <th>{en ? "Experience" : "体験"}</th>
            <th>{en ? "Date" : "実施日"}</th>
            <th>{en ? "Status / payment" : "状態・決済"}</th>
            <th className="num">{en ? "Amount" : "金額"}</th>
            <th className="num">{en ? "Commission" : "コミッション"}</th>
            <th><span className="pt-visually-hidden">{en ? "Actions" : "操作"}</span></th>
          </tr></thead>
          <tbody>
            {pageRows.length === 0 && <tr><td colSpan={8} className="pt-empty">{t().common.empty}</td></tr>}
            {pageGroups.map((g) => [
              // A guest header only where it adds something: several items, or a partner case that can take another experience.
              (g.rows.length > 1 || g.rows[0].caseId || g.rows[0].sample) && <tr key={`g-${g.key}`} className="pt-case-group"><th scope="rowgroup" colSpan={8}><span>{g.customer}</span><small>{en ? `${g.rows.length} ${g.rows.length === 1 ? "item" : "items"}` : `${g.rows.length}件`}</small>{access.cases && g.rows[0].caseId && <Link className="pt-inline-link pt-small" href={"/partner/experiences/?previousCase=" + encodeURIComponent(g.rows[0].caseId)}>{en ? "Add an experience for this guest" : "このお客様に体験を追加"}</Link>}</th></tr>,
              ...g.rows.map((r) => {
              const url = productUrl(r);
              return <tr key={r.href + r.ref} className="pt-case-tr">
                <td><span className="pt-nowrap">{jst(r.updated, false)}</span></td>
                <td><button type="button" className="pt-case-open" onClick={() => { setDemoId(""); setSelected(r); }}><strong>{r.ref}</strong><small>{r.source}{r.partnerRef ? ` · ${r.partnerRef}` : ""}</small>{r.assignee && <small>{en ? "Assignee" : "担当"}: {r.assignee}</small>}</button></td>
                <td><span className="pt-case-title">{r.title}</span>{url && <a className="pt-inline-link pt-small" href={url} target="_blank" rel="noreferrer">{en ? "View" : "体験ページ"} ↗</a>}</td>
                <td><span className="pt-nowrap">{r.day ?? "—"}</span></td>
                <td><span className="pt-case-status">{r.status}</span><small className="pt-case-payment">{r.payment}</small></td>
                <td className="num">{yen(r.amount)}</td>
                <td className="num">{r.commission !== null ? yen(r.commission) : "—"}</td>
                <td><div className="pt-case-row-actions"><Button small kind="secondary" onClick={() => { setDemoId(""); setSelected(r); }}>{en ? "Details" : "詳細"}</Button></div></td>
              </tr>;
            })])}
          </tbody>
        </table>
      </div>
      {groups.length > PAGE && (
        <div className="pt-pagination">
          <span>{page * PAGE + 1}–{Math.min(groups.length, (page + 1) * PAGE)} / {groups.length}</span>
          <Button kind="secondary" small disabled={!page} onClick={() => setPage(page - 1)}>{en ? "Previous" : "前へ"}</Button>
          <Button kind="secondary" small disabled={(page + 1) * PAGE >= groups.length} onClick={() => setPage(page + 1)}>{en ? "Next" : "次へ"}</Button>
        </div>
      )}
      {detail && (
        <PortalDialog className="pt-case-modal pt-case-details" closeInFooter={false} title={detail.title} subtitle={`${detail.customer} · ${detail.ref}`} onClose={hideDetail}>
          {detail.caseId ? <HotelCaseDetail id={detail.caseId} inModal /> : (
            <div className="pt-card">
              {detail.sample ? <DemoCaseFacts sample={detail.sample} item={detail} en={en} /> : <BookingFacts item={detail} en={en} demo={me.demo === true} />}
            </div>
          )}
        </PortalDialog>
      )}
      <Link href="/partner/reservations/">{en ? "Booking and commission details" : "予約・コミッション明細"}</Link>
    </>
  );
}

/** A referral booking (no partner case): everything the ledger row carries, with the full record linked. */
function BookingFacts({ item, en, demo }: { item: Item; en: boolean; demo: boolean }) {
  const F = t().cases.facts;
  const rows: [string, string][] = [
    [en ? "Reference" : "案件番号", `${item.ref} · ${item.source}${item.partnerRef ? ` · ${F.ref} ${item.partnerRef}` : ""}`],
    [F.customer, item.customer],
    [F.experience, item.title],
    [F.date, item.day || "—"],
    [en ? "Status" : "状態", item.status],
    [en ? "Payment" : "決済", item.payment],
    [en ? "Amount" : "金額", yen(item.amount)],
    [en ? "Commission" : "コミッション", item.commission !== null ? yen(item.commission) : "—"],
    [F.assignee, item.assignee || "—"],
    [en ? "Updated" : "更新日", jst(item.updated, true)],
  ];
  return <>
    <dl className="pt-kv">{rows.map(([k, v]) => <Fragment key={k}><dt>{k}</dt><dd>{v}</dd></Fragment>)}</dl>
    <p style={{ marginTop: 12 }}><Link href={item.href}>{en ? "Full booking record" : "予約明細を確認する"} →</Link></p>
    {demo && <Notice>{en ? "Sample booking made through your referral link. On a live account the full record shows the guest's booking details, payment and commission history, and for partner requests the quote, the message thread with our operations team and the guest guide." : "紹介リンク経由のサンプル予約です。本番アカウントでは、予約明細にお客様の予約内容・決済とコミッションの履歴が表示され、代理予約の案件では見積もり・運営とのメッセージ・お客様への案内文もここで確認できます。"}</Notice>}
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
    [F.lang, label(S.lang, sample.lang ?? "en")],
    [F.customer, `${sample.customerName}${sample.customerCountry ? ` (${sample.customerCountry})` : ""}${sample.customerEmail ? ` · ${sample.customerEmail}` : ""}`],
    ...(sample.requirements ? [[F.requirements, sample.requirements] as [string, string]] : []),
    ...Object.entries(sample.extra ?? {}),
    [F.assignee, `${sample.assignee || "—"}${sample.partnerRef ? ` · ${F.ref} ${sample.partnerRef}` : ""}`],
    [en ? "Status" : "状態", `${item.status} · ${item.payment}`],
  ];
  return <>
    <dl className="pt-kv">{rows.map(([k, v]) => <Fragment key={k}><dt>{k}</dt><dd style={{ whiteSpace: "pre-wrap" }}>{v}</dd></Fragment>)}</dl>
    <Notice>{en ? "Demo case registered in this tab. A real case adds the operations team's quote, the message thread for confirming or changing the arrangement, booking and commission status, and the guest guide that can be emailed to the guest once the booking is confirmed." : "このタブ内に登録したデモ案件です。実際の案件では、ここに運営からの見積もり、手配内容の確認・変更をやりとりするメッセージ、予約・コミッションの状況、予約確定後にお客様へメールで送れる案内文が加わります。"}</Notice>
  </>;
}
