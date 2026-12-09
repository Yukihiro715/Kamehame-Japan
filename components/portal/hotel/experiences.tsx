"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, MapPin, Clock3, Search, List, LayoutGrid, Map as MapIcon } from "lucide-react";
import { api, errorText, pct, yen } from "../client";
import { label, t, tx } from "../i18n";
import { ProductTitleLink } from "./product-title-link";
import { HotelCaseNew } from "./case-new";
import { PortalDialog, InfoHelp, TermLabel } from "../help";
import { usePortal } from "../shell";
import { partnerAccess } from "../partner-access";
import { Badge, Button, Loading, Notice } from "../ui";
import { ExperienceMap, type MapConfig, type MapPoint } from "./experience-map";
import { ShareDialog, type ShareLink } from "./share-dialog";
import { prefectureOf, prefectureOrder } from "@/lib/portal/prefectures";

import { caseCommissionGross, CASE_COMMISSION_BP } from "@/lib/referral/money";
import { sortExperiences, type ExperienceSort } from "@/lib/portal/experience-sort";

interface Term { bookingPaused?: boolean; popularityRank: number | null; bookingMode: "instant" | "request" | "quote"; slug: string; title: string; titleEn: string; tagline: string; city: string; area: string; areaEn: string; duration: string; durationEn: string; group: string; groupEn: string; img: string; basePrice: string; priceUnit: "person" | "group"; priceNote?: string; referable: boolean; rateBp: number | null; referenceAvgJpy: number | null; referenceNote: string | null; commissionExampleGross: number | null; policyFrom: string | null; lat?: number; lng?: number }

const VIEW_KEY = "kh-portal-experience-view";

export function HotelExperiences() {
  const { hotel, me, lang } = usePortal();
  const X = t().experiences, S = t().status, en = lang !== "ja", access = partnerAccess(hotel, me.memberships);
  const [rows, setRows] = useState<Term[] | null>(null), [err, setErr] = useState<string | null>(null), [relay, setRelay] = useState(false);
  const [selected, setSelected] = useState<Term | null>(null), [share, setShare] = useState<Term | null>(null);
  const [sort, setSort] = useState<ExperienceSort>("default");
  const [search, setSearch] = useState(""), [pref, setPref] = useState(""), [mode, setMode] = useState("");
  const [preference, setView] = useState<"cards" | "rows" | "map">("map");
  const [mapConfig, setMapConfig] = useState<MapConfig | null>(null);
  const view = preference === "map" && !mapConfig ? "rows" : preference;
  const [links, setLinks] = useState<Record<string, ShareLink>>({});
  const [retry, setRetry] = useState(0);
  const [previousGuest, setPreviousGuest] = useState("");
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the stored view exists only after mount
    try { const saved = localStorage.getItem(VIEW_KEY); if (saved === "rows" || saved === "cards") setView(saved); } catch { /* ignore */ }
  }, []);
  useEffect(() => {
    if (!hotel) return;
    let live = true;
    api<{ experiences: Term[]; relay: boolean; map: MapConfig | null }>("GET", `hotel/experiences?hotel=${hotel.id}`).then((d) => { if (live) { setRows(d.experiences.map(x => {
      if (!d.relay) return x;
      const price = x.basePrice.match(/^¥([\d,]+)/);
      return { ...x, rateBp: CASE_COMMISSION_BP, commissionExampleGross: price ? caseCommissionGross(Number(price[1].replaceAll(",", ""))) : null };
    })); setMapConfig(d.map); setRelay(d.relay); setErr(null); } }).catch((e) => { if (live) setErr(errorText(e)); });
    const previous = new URLSearchParams(window.location.search).get("previousCase");
    if (previous) void api<{case: {site_id: string; customer_name: string}}>("GET", `hotel/cases/${encodeURIComponent(previous)}`)
      .then(({case: linked}) => { if (live && linked.site_id === hotel.id) setPreviousGuest(linked.customer_name); })
      .catch(() => {});
    return () => { live = false; };
  }, [hotel, retry]);
  const changeView = (v: "cards" | "rows" | "map") => { setView(v); try { localStorage.setItem(VIEW_KEY, v); } catch { /* ignore */ } };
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
    }), sort, relay);
  }, [rows, search, pref, mode, sort, relay]);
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
  const shareLabel = canBrochure ? tx("パンフレットを作成する", "Create a brochure", "Crear un folleto") : tx("紹介リンク・QRを取得", "Get referral link & QR", "Obtener enlace y QR");
  const publicPath = (x: Term) => x.slug === "mt-fuji-golf-day" ? `/${lang}/golf-tours/` : `/${lang}/${x.city}/${x.slug}/`;
  const renderActions = (x: Term, short = false) => <>
    {relay && <Button disabled={x.bookingPaused || selected !== null} onClick={() => setSelected(x)}>{selected?.slug === x.slug ? t().common.loading : x.bookingPaused ? tx("予約受付停止中", "Bookings paused", "Reservas suspendidas") : tx("予約・相談する", "Book or enquire", "Reservar o consultar")}</Button>}
    {(access.refer || canBrochure) && <Button kind="secondary" onClick={() => setShare(x)}>{short && canBrochure ? tx("パンフレット", "Brochure", "Folleto") : shareLabel}</Button>}
  </>;
  const renderRow = (x: Term) => {
    const title = en ? x.titleEn : x.title;
    const metadata = [whereLabel(x), en ? x.durationEn : x.duration, en ? x.groupEn : x.group].filter(Boolean).join(" · ");
    return <article className="pt-catalog-row" key={x.slug}>
      <img className="pt-row-photo" src={x.img} alt="" loading="lazy"/>
      <div className="pt-row-info">
        <div className="pt-row-heading"><h2><ProductTitleLink href={publicPath(x)} title={title}/></h2>
          {x.bookingMode !== "request" && <Badge>{label(S.bookingModeTag, x.bookingMode)}</Badge>}
        </div>
        <p className="pt-row-meta" title={metadata}>{metadata}</p>
      </div>
      <div className="pt-row-money"><small>{x.priceUnit === "group" ? tx("1組（税込）","Per group (incl. tax)","Por grupo (con imp.)") : tx("1名（税込）","Per person (incl. tax)","Por persona (con imp.)")}</small>
        <strong>{x.basePrice}</strong>{x.priceNote && !en && <InfoHelp label={X.basePrice}><p>{x.priceNote}</p></InfoHelp>}
      </div>
      <div className="pt-row-money"><small>{tx("コミッション目安（税込）","Est. commission (incl. tax)","Comisión aprox. (con imp.)")}</small>
        {relay || x.referable ? <><strong>{yen(x.commissionExampleGross)}</strong> <span>{pct(x.rateBp)}</span></> : <Badge tone="warn">{X.notReferable}</Badge>}
      </div>
      <div className="pt-catalog-row-actions">{renderActions(x, true)}</div>
    </article>;
  };
  const renderCard = (x: Term, compact = false) => {
    const meta = <p className="pt-experience-meta"><Clock3 size={14} aria-hidden="true"/>{en ? x.durationEn : x.duration}<span>·</span>{en ? x.groupEn : x.group}</p>;
    const terms = <div className="pt-referral-terms"><div><TermLabel label={X.rate} term="rate" en={en}/><b>{(relay || x.referable) ? pct(x.rateBp) : "—"}</b></div><div><span>{X.example}</span><b>{yen(x.commissionExampleGross)}</b></div></div>;
    return <article className="pt-experience-card" key={x.slug}>
      <div className="pt-experience-image"><img src={x.img} alt="" loading="lazy"/>{!relay && !x.referable && <span><Badge tone="warn">{X.notReferable}</Badge></span>}</div>
      <div className="pt-experience-body">
        <span className="pt-experience-area"><MapPin size={14} aria-hidden="true"/>{whereLabel(x)}</span>
        <h2>{en ? x.titleEn : x.title}</h2>
        {!compact && meta}
        <div className="pt-experience-price">
          {!compact && <small>{X.basePrice}</small>}
          <b>{x.priceUnit === "group" ? tx("1組", "Per group", "Por grupo") : tx("1名", "Per person", "Por persona")}</b>
          <strong>{x.basePrice}</strong><span>{tx("（税込）", "(tax incl.)", "(imp. incl.)")}</span>
        </div>
        {compact ? <p className="pt-experience-meta">{X.rate} {pct(x.rateBp)} · {X.example} {yen(x.commissionExampleGross)}</p> : terms}
        {x.priceNote && !en && !compact && <p className="pt-experience-meta">{x.priceNote}</p>}
        {!compact && x.bookingMode !== "request" && <Badge tone="neutral">{label(S.bookingModeTag, x.bookingMode)}</Badge>}
        <div className="pt-experience-actions">
          {renderActions(x)}
          <a className="pt-experience-public" href={`https://kamehame-japan.com${publicPath(x)}`} target="_blank" rel="noopener noreferrer">
            {tx("一般向けサイトで詳細を見る", "View on the public site", "Ver detalles en el sitio público")}<ArrowUpRight size={13} aria-hidden="true" />
          </a>
        </div>
      </div>
    </article>;
  };
  const bySlug = new Map(filtered.map((x) => [x.slug, x]));
  return <>
    {previousGuest && <Notice>{tx(`${previousGuest} 様に追加する体験を選んでください。`, `Choose an experience for ${previousGuest}.`, `Elija una experiencia para ${previousGuest}.`)} <Link href="/partner/cases/">{tx("予約・案件管理に戻る", "Back to bookings & cases", "Volver a reservas y casos")}</Link></Notice>}
    <p className="pt-page-description">{tx("お客様に合う体験を探して、紹介・代理予約へ。料金と条件を確認し、代理予約やゲスト向けパンフレットの作成が可能です。", "Find experiences for your guests. Check prices and terms, book on their behalf or create a guest brochure.", "Encuentre experiencias para sus huéspedes. Consulte precios y condiciones, reserve en su nombre o cree un folleto para ellos.")}</p>
    <div className="pt-catalog-tools">
      <label className="pt-search"><Search size={18} aria-hidden="true"/><input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={tx("体験名・都道府県で検索", "Search experiences or prefectures", "Buscar experiencias o prefecturas")} aria-label={tx("体験名・都道府県で検索", "Search experiences or prefectures", "Buscar experiencias o prefecturas")}/></label>
      <select value={pref} onChange={(e) => setPref(e.target.value)} aria-label={tx("都道府県", "Prefecture", "Prefectura")}><option value="">{tx("すべての都道府県", "All prefectures", "Todas las prefecturas")}</option>{prefectures.map((p) => <option key={p.key} value={p.key}>{p.name}</option>)}</select>
      <select value={mode} onChange={(e) => setMode(e.target.value)} aria-label={tx("予約方法", "Booking type", "Tipo de reserva")}><option value="">{tx("すべての予約方法", "All booking types", "Todos los tipos de reserva")}</option>{Object.entries(S.bookingModeTag).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      <div className="pt-view-toggle" role="group" aria-label={tx("表示方法", "View", "Ver")}>
        <button type="button" className={view === "cards" ? "on" : ""} aria-pressed={view === "cards"} onClick={() => changeView("cards")}><LayoutGrid size={16} aria-hidden="true"/>{tx("カード", "Cards", "Tarjetas")}</button>
        <button type="button" className={view === "rows" ? "on" : ""} aria-pressed={view === "rows"} onClick={() => changeView("rows")}><List size={16}/>{tx("行表示","List","Lista")}</button>
        {mapConfig && <button type="button" className={view === "map" ? "on" : ""} aria-pressed={view === "map"} onClick={() => changeView("map")}><MapIcon size={16} aria-hidden="true"/>{tx("地図", "Map", "Mapa")}</button>}
      </div>
    </div>
    <div className="pt-result-count"><span role="status">{t().common.items(filtered.length)}</span><div className="pt-catalog-sort"><label>{tx("並べ替え", "Sort", "Ordenar")}<select value={sort} onChange={e => setSort(e.target.value as ExperienceSort)}><option value="default">{tx("掲載順", "Listed order", "Orden del catálogo")}</option><option value="commission">{tx("コミッションが高い順", "Highest commission", "Mayor comisión")}</option><option value="popular">{tx("人気順", "Most popular", "Más populares")}</option></select></label><InfoHelp label={tx("並べ替えの基準", "Sorting experiences", "Orden de las experiencias")}><p>{tx("コミッションが高い順は、カードに表示されているコミッションの目安（税込）の金額で並べます。1名あたり・1組あたりの違いは各料金表示をご確認ください。金額未定・紹介対象外の体験は最後に表示します。", "Highest commission uses the displayed estimate including tax. The basis may be per person or per group; check each price label. Experiences without an estimate appear last.", "«Mayor comisión» usa la estimación mostrada con impuestos. La base puede ser por persona o por grupo; compruebe cada etiqueta de precio. Las experiencias sin estimación aparecen al final.")}</p><p>{me.demo ? (tx("デモの人気順は、架空の予約確定・実施済みサンプルを基に並べています。", "Popularity in the demo uses fictional confirmed and completed bookings.", "La popularidad en la demo usa reservas ficticias confirmadas y completadas.")) : (tx("人気順は、直近90日間にKAMEHAME JAPAN全体で登録された、現在「予約確定」「実施済み」の予約件数を基準にします。キャンセル・全額返金・決済異議のある予約は除外します。同数・実績なしの場合は掲載順になります。", "Popularity uses bookings registered across KAMEHAME JAPAN in the past 90 days that are currently confirmed or completed. Cancelled, fully refunded and disputed bookings are excluded. Ties and experiences without bookings retain their listed order.", "La popularidad usa las reservas registradas en todo KAMEHAME JAPAN en los últimos 90 días que están confirmadas o completadas. Se excluyen las canceladas, reembolsadas por completo y en disputa. Los empates y las experiencias sin reservas mantienen el orden del catálogo."))}</p></InfoHelp></div>{(search || pref || mode) && <Button kind="link" small onClick={clear}>{t().common.clear}</Button>}</div>
    {sort === "popular" && filtered.length > 0 && filtered.every(x => x.popularityRank === null) && <p className="pt-small pt-muted">{tx("表示中の体験には直近90日の予約実績がないため、掲載順で表示しています。", "No recent confirmed bookings for these experiences. Showing listed order.", "No hay reservas confirmadas recientes para estas experiencias. Se muestra el orden del catálogo.")}</p>}
    {filtered.length === 0 ? <div className="pt-card pt-empty-state"><Search size={28}/><h2>{tx("条件に合う体験がありません", "No matching experiences", "No hay experiencias que coincidan")}</h2><p>{tx("キーワードや都道府県、予約方法を変えてお試しください。", "Try another name, prefecture or booking type.", "Pruebe con otro nombre, prefectura o tipo de reserva.")}</p><Button kind="secondary" onClick={clear}>{t().common.clear}</Button></div>
    : view === "map" ? <ExperienceMap config={mapConfig} lang={lang} points={points} renderCard={(slug, compact) => { const row = bySlug.get(slug); return row && renderCard(row, compact); }} />
    : view === "rows" ? <div className="pt-experience-rows"><div className="pt-row-grid">{filtered.map(renderRow)}</div></div>
    : <div className="pt-catalog-grid">{filtered.map(x => renderCard(x))}</div>}
    {share && hotel && <ShareDialog x={share} hotel={hotel} me={me} en={en} canRefer={access.refer} canBrochure={canBrochure} link={links[share.slug]} onLink={(slug, link) => setLinks((l) => ({ ...l, [slug]: link }))} onClose={() => setShare(null)} />}
    {selected && <BookingDialog experience={selected} onClose={() => setSelected(null)} />}
  </>;
}

function BookingDialog({ experience, onClose }: { experience: Term; onClose: () => void }) {
  const { hotel, me, lang } = usePortal();
  const site = hotel?.id;
  const en = lang !== "ja";
  const requiresCard = !!site && hotel?.partner_type === "agency" && !me.demo;
  const [card, setCard] = useState<{ enabled: boolean; registered: boolean }>();
  const [error, setError] = useState("");
  useEffect(() => {
    if (!requiresCard) return;
    let active = true;
    api<{ enabled: boolean; registered: boolean }>("GET", `hotel/card?hotel=${encodeURIComponent(site!)}`)
      .then((status) => { if (active) setCard(status); })
      .catch((e) => { if (active) setError(errorText(e)); });
    return () => { active = false; };
  }, [requiresCard, site]);

  const title = en ? experience.titleEn : experience.title;
  if (requiresCard && !card && !error) return null;
  if (requiresCard && !card?.registered) {
    const canRegister = me.memberships?.some((m) => m.scopeType === "hotel" && m.scopeId === site && m.role === "partner_manager");
    return <PortalDialog title={card?.enabled ? tx("クレジットカードの登録が必要です", "Register a credit card first", "Registre primero una tarjeta de crédito") : title} onClose={onClose} subtitle={card?.enabled ? title : undefined}>
      {error ? <Notice tone="bad">{error}</Notice> : !card?.enabled ?
        <Notice>{tx("カード決済は準備中です。運営にお問い合わせください。", "Card payments are being set up. Contact our team.", "El pago con tarjeta está en preparación. Contacte con nuestro equipo.")}</Notice> :
        <>
          <p>{tx("予約にはクレジットカードの登録が必要です。登録後、この体験の予約手続きに進めます。", "Register a credit card before booking this experience.", "Registre una tarjeta de crédito para reservar esta experiencia.")}</p>
          {canRegister
            ? <Link className="pt-btn pt-btn-primary pt-card-setup-link" href="/partner/account/#booking-card">{tx("カードを登録する", "Register a card", "Registrar una tarjeta")}</Link>
            : <p>{tx("管理者にカード登録を依頼してください。", "Ask your administrator to register a card.", "Pida al administrador de su sede que registre una tarjeta.")}</p>}
        </>}
    </PortalDialog>;
  }
  return <PortalDialog title={title} onClose={onClose} className="pt-case-modal" closeInFooter={false} subtitle={[en ? experience.areaEn : experience.area, en ? experience.durationEn : experience.duration, experience.basePrice].join(" · ")}>
    <HotelCaseNew experience={experience.slug} />
  </PortalDialog>;
}
