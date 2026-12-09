"use client";

import { useEffect, useMemo, useState } from "react";
import { MapPin, Clock3, Search, LayoutGrid, Map as MapIcon } from "lucide-react";
import { api, errorText, pct, yen } from "../client";
import { label, t, tx } from "../i18n";
import { HotelCaseNew } from "./case-new";
import { PortalDialog, InfoHelp, TermLabel } from "../help";
import { usePortal } from "../shell";
import { partnerAccess } from "../partner-access";
import { Badge, Button, Loading, Notice } from "../ui";
import { ExperienceMap, type MapConfig, type MapPoint } from "./experience-map";
import { ShareDialog, type ShareLink } from "./share-dialog";
import { prefectureOf, prefectureOrder } from "@/lib/portal/prefectures";

import { sortExperiences, type ExperienceSort } from "@/lib/portal/experience-sort";

interface Term { popularityRank: number | null; bookingMode: "instant" | "request" | "quote"; slug: string; title: string; titleEn: string; tagline: string; city: string; area: string; areaEn: string; duration: string; durationEn: string; group: string; groupEn: string; img: string; basePrice: string; priceUnit: "person" | "group"; priceNote?: string; referable: boolean; rateBp: number | null; referenceAvgJpy: number | null; referenceNote: string | null; commissionExampleNet: number | null; policyFrom: string | null; lat?: number; lng?: number }

const VIEW_KEY = "kh-portal-experience-view";

export function HotelExperiences() {
  const { hotel, me, lang } = usePortal();
  const X = t().experiences, S = t().status, en = lang !== "ja", access = partnerAccess(hotel, me.memberships);
  const [rows, setRows] = useState<Term[] | null>(null), [err, setErr] = useState<string | null>(null), [relay, setRelay] = useState(false);
  const [selected, setSelected] = useState<Term | null>(null), [share, setShare] = useState<Term | null>(null);
  const [sort, setSort] = useState<ExperienceSort>("default");
  const [search, setSearch] = useState(""), [pref, setPref] = useState(""), [mode, setMode] = useState("");
  const [view, setView] = useState<"cards" | "map">("map");
  const [mapConfig, setMapConfig] = useState<MapConfig | null>(null);
  const [links, setLinks] = useState<Record<string, ShareLink>>({});
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the stored view exists only after mount
    try { if (localStorage.getItem(VIEW_KEY) === "cards") setView("cards"); } catch { /* ignore */ }
  }, []);
  useEffect(() => {
    if (!hotel) return;
    let live = true;
    api<{ experiences: Term[]; relay: boolean; map: MapConfig | null }>("GET", `hotel/experiences?hotel=${hotel.id}`).then((d) => { if (live) { setRows(d.experiences); setMapConfig(d.map); setRelay(d.relay); setErr(null); } }).catch((e) => { if (live) setErr(errorText(e)); });
    return () => { live = false; };
  }, [hotel, retry]);
  const changeView = (v: "cards" | "map") => { setView(v); try { localStorage.setItem(VIEW_KEY, v); } catch { /* ignore */ } };
  const prefName = (x: Term) => { const p = prefectureOf(x.city, { ja: x.area, en: x.areaEn }); return en ? p.en : p.ja; };
  // "Tokyo · Tokyo (Shibuya)" reads twice; show the prefecture only when the area text does not already name it.
  const whereLabel = (x: Term) => { const pref = prefName(x), area = en ? x.areaEn : x.area; return area.startsWith(pref.replace(/[都府県]$/, "")) ? area : `${pref} · ${area}`; };
  const prefectures = useMemo(() => {
    if (!rows) return [] as { key: string; name: string }[];
    const byPref = new Map<string, string>();
    for (const x of rows) { const p = prefectureOf(x.city, { ja: x.area, en: x.areaEn }); if (!byPref.has(p.ja)) byPref.set(p.ja, x.city); }
    return [...byPref.entries()].sort((a, b) => prefectureOrder(a[1], b[1])).map(([key, city]) => ({ key, name: prefName(rows.find((x) => x.city === city)!) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- prefName only depends on the language, which re-renders anyway
  }, [rows, en]);
  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return sortExperiences((rows ?? []).filter((x) => {
      const region = prefectureOf(x.city, { ja: x.area, en: x.areaEn });
      return (!query || [x.title, x.titleEn, x.area, x.areaEn, x.city, region.ja, region.en].join(" ").toLocaleLowerCase().includes(query))
        && (!pref || region.ja === pref) && (!mode || x.bookingMode === mode);
    }), sort);
  }, [rows, search, pref, mode, sort]);
  const points = useMemo<MapPoint[]>(() => {
    const perCity: Record<string, number> = {};
    return filtered.map((x) => {
      const p = prefectureOf(x.city, { ja: x.area, en: x.areaEn });
      const exact = typeof x.lat === "number" && typeof x.lng === "number";
      const n = exact ? 0 : (perCity[x.city] = (perCity[x.city] ?? 0) + 1);
      const angle = n * 2.4, r = n ? 0.012 + 0.004 * n : 0;
      return { slug: x.slug, title: en ? x.titleEn : x.title, lat: exact ? x.lat! : p.lat + Math.sin(angle) * r, lng: exact ? x.lng! : p.lng + Math.cos(angle) * r, exact };
    });
  }, [en, filtered]);
  if (err) return <><Notice tone="bad">{err}</Notice><Button kind="secondary" onClick={() => setRetry((v) => v + 1)}>{tx("再読み込み", "Try again", "Reintentar")}</Button></>;
  if (!rows) return <Loading />;
  const clear = () => { setSearch(""); setPref(""); setMode(""); };
  const canBrochure = hotel?.partner_type === "agency" || me.demo === true;
  const shareLabel = canBrochure ? (tx("紹介用リンク・PDFを作成する", "Referral link & PDF", "Enlace de recomendación y PDF")) : (tx("紹介用リンク・QRを取得", "Referral link & QR", "Enlace de recomendación y QR"));
  const compactShareLabel = canBrochure ? tx("紹介リンク・PDF", "Referral link & PDF", "Enlace y PDF") : tx("紹介リンク・QR", "Referral link & QR", "Enlace y QR");
  const renderCard = (x: Term, compact = false) => {
    const meta = <p className="pt-experience-meta"><Clock3 size={14} aria-hidden="true"/>{en ? x.durationEn : x.duration}<span>·</span>{en ? x.groupEn : x.group}</p>;
    const terms = <div className="pt-referral-terms"><div><TermLabel label={X.rate} term="rate" en={en}/><b>{x.referable ? pct(x.rateBp) : "—"}</b></div><div><span>{X.example}</span><b>{x.commissionExampleNet !== null ? yen(x.commissionExampleNet) : "—"}</b></div></div>;
    const bookingMode = <Badge tone="neutral">{label(S.bookingModeTag, x.bookingMode)}</Badge>;
    return <article className="pt-experience-card" key={x.slug}>
      <div className="pt-experience-image"><img src={x.img} alt="" loading="lazy"/><span><Badge tone={x.referable ? "ok" : "warn"}>{x.referable ? X.referable : X.notReferable}</Badge></span></div>
      <div className="pt-experience-body">
        <span className="pt-experience-area"><MapPin size={14} aria-hidden="true"/>{whereLabel(x)}</span>
        <h2>{en ? x.titleEn : x.title}</h2>
        {!compact && meta}
        <div className="pt-experience-price"><small>{X.basePrice}</small><strong>{x.basePrice}</strong><span>{x.priceUnit === "group" ? X.perGroup : X.perPerson}</span></div>
        {!compact && terms}
        <details className="pt-price-details">
          <summary>{compact ? tx("体験の詳細・コミッション", "Experience and referral details", "Detalles y comisión") : tx("料金・コミッションの補足", "Price and referral details", "Precio y condiciones de recomendación")}</summary>
          {compact && <div className="pt-map-experience-details">{meta}{bookingMode}{terms}</div>}
          {x.priceNote && !en && <p>{x.priceNote}</p>}
          <p>{X.refAvg}: {x.referenceAvgJpy ? yen(x.referenceAvgJpy) : "—"}{x.referenceNote && !en ? `（${x.referenceNote}）` : ""}</p><p>{X.note}</p>
        </details>
        <div className="pt-experience-actions">
          {!compact && bookingMode}
          {(access.refer || canBrochure) && <Button onClick={() => setShare(x)}>{compact ? compactShareLabel : shareLabel}</Button>}
          {relay && <Button kind="secondary" onClick={() => setSelected(x)}>{label(S.bookingMode, x.bookingMode)}</Button>}
        </div>
        {links[x.slug] && <p className="pt-small pt-muted pt-share-issued">{tx("紹介リンク発行済み", "Referral link issued", "Enlace de recomendación creado")} · <a href={links[x.slug].url} target="_blank" rel="noreferrer">{links[x.slug].url}</a></p>}
      </div>
    </article>;
  };
  const bySlug = new Map(filtered.map((x) => [x.slug, x]));
  return <>
    <p className="pt-page-description">{tx("お客様に合う体験を探して、紹介・予約へ。料金と紹介条件を確認し、紹介用のリンク・PDFを作成できます。", "Find the right experience for your guests. Check the price and referral terms, then create a referral link or PDF, or send a booking request.", "Encuentre la experiencia ideal para sus huéspedes. Consulte el precio y las condiciones de recomendación y, después, cree un enlace o PDF de recomendación o envíe una solicitud de reserva.")}</p>
    <div className="pt-catalog-tools">
      <label className="pt-search"><Search size={18} aria-hidden="true"/><input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={tx("体験名・都道府県で検索", "Search experiences or prefectures", "Buscar experiencias o prefecturas")} aria-label={tx("体験名・都道府県で検索", "Search experiences or prefectures", "Buscar experiencias o prefecturas")}/></label>
      <select value={pref} onChange={(e) => setPref(e.target.value)} aria-label={tx("都道府県", "Prefecture", "Prefectura")}><option value="">{tx("すべての都道府県", "All prefectures", "Todas las prefecturas")}</option>{prefectures.map((p) => <option key={p.key} value={p.key}>{p.name}</option>)}</select>
      <select value={mode} onChange={(e) => setMode(e.target.value)} aria-label={tx("予約方法", "Booking type", "Tipo de reserva")}><option value="">{tx("すべての予約方法", "All booking types", "Todos los tipos de reserva")}</option>{Object.entries(S.bookingModeTag).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      <div className="pt-view-toggle" role="group" aria-label={tx("表示方法", "View", "Ver")}>
        <button type="button" className={view === "cards" ? "on" : ""} aria-pressed={view === "cards"} onClick={() => changeView("cards")}><LayoutGrid size={16} aria-hidden="true"/>{tx("カード", "Cards", "Tarjetas")}</button>
        <button type="button" className={view === "map" ? "on" : ""} aria-pressed={view === "map"} onClick={() => changeView("map")}><MapIcon size={16} aria-hidden="true"/>{tx("地図", "Map", "Mapa")}</button>
      </div>
    </div>
    <div className="pt-result-count"><span role="status">{t().common.items(filtered.length)}</span><div className="pt-catalog-sort"><label>{tx("並べ替え", "Sort", "Ordenar")}<select value={sort} onChange={e => setSort(e.target.value as ExperienceSort)}><option value="default">{tx("掲載順", "Listed order", "Orden del catálogo")}</option><option value="commission">{tx("コミッションが高い順", "Highest commission", "Mayor comisión")}</option><option value="popular">{tx("人気順", "Most popular", "Más populares")}</option></select></label><InfoHelp label={tx("並べ替えの基準", "Sorting experiences", "Orden de las experiencias")}><p>{tx("コミッションが高い順は、カードに表示されているコミッションの目安（税抜）の金額で並べます。1名あたり・1組あたりの違いは各料金表示をご確認ください。金額未定・紹介対象外の体験は最後に表示します。", "Highest commission uses the displayed estimate excluding tax. The basis may be per person or per group; check each price label. Experiences without an estimate appear last.", "«Mayor comisión» usa la estimación mostrada sin impuestos. La base puede ser por persona o por grupo; compruebe cada etiqueta de precio. Las experiencias sin estimación aparecen al final.")}</p><p>{me.demo ? (tx("デモの人気順は、架空の予約確定・実施済みサンプルを基に並べています。", "Popularity in the demo uses fictional confirmed and completed bookings.", "La popularidad en la demo usa reservas ficticias confirmadas y completadas.")) : (tx("人気順は、直近90日間にKAMEHAME JAPAN全体で登録された、現在「予約確定」「実施済み」の予約件数を基準にします。キャンセル・全額返金・決済異議のある予約は除外します。同数・実績なしの場合は掲載順になります。", "Popularity uses bookings registered across KAMEHAME JAPAN in the past 90 days that are currently confirmed or completed. Cancelled, fully refunded and disputed bookings are excluded. Ties and experiences without bookings retain their listed order.", "La popularidad usa las reservas registradas en todo KAMEHAME JAPAN en los últimos 90 días que están confirmadas o completadas. Se excluyen las canceladas, reembolsadas por completo y en disputa. Los empates y las experiencias sin reservas mantienen el orden del catálogo."))}</p></InfoHelp></div>{(search || pref || mode) && <Button kind="link" small onClick={clear}>{t().common.clear}</Button>}</div>
    {sort === "popular" && filtered.length > 0 && filtered.every(x => x.popularityRank === null) && <p className="pt-small pt-muted">{tx("表示中の体験には直近90日の予約実績がないため、掲載順で表示しています。", "No recent confirmed bookings for these experiences. Showing listed order.", "No hay reservas confirmadas recientes para estas experiencias. Se muestra el orden del catálogo.")}</p>}
    {filtered.length === 0 ? <div className="pt-card pt-empty-state"><Search size={28}/><h2>{tx("条件に合う体験がありません", "No matching experiences", "No hay experiencias que coincidan")}</h2><p>{tx("キーワードや都道府県、予約方法を変えてお試しください。", "Try another name, prefecture or booking type.", "Pruebe con otro nombre, prefectura o tipo de reserva.")}</p><Button kind="secondary" onClick={clear}>{t().common.clear}</Button></div>
    : view === "map" ? <ExperienceMap config={mapConfig} lang={lang} points={points} renderCard={(slug, compact) => { const row = bySlug.get(slug); return row && renderCard(row, compact); }} />
    : <div className="pt-catalog-grid">{filtered.map((x) => renderCard(x))}</div>}
    {share && hotel && <ShareDialog x={share} hotel={hotel} me={me} en={en} canRefer={access.refer} canBrochure={canBrochure} link={links[share.slug]} onLink={(slug, link) => setLinks((l) => ({ ...l, [slug]: link }))} onClose={() => setShare(null)} />}
    {selected && <PortalDialog title={en ? selected.titleEn : selected.title} onClose={() => setSelected(null)} className="pt-case-modal" closeInFooter={false} subtitle={[en?selected.areaEn:selected.area,en?selected.durationEn:selected.duration,selected.basePrice].join(" · ")}><HotelCaseNew experience={selected.slug}/></PortalDialog>}
  </>;
}
