"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { api, errorText, jst, yen } from "../client";
import { t, tx } from "../i18n";
import { usePortal } from "../shell";
import { helpText, TermLabel } from "../help";
import { partnerAccess } from "../partner-access";
import { Button, Card, Loading, Notice, PeriodPicker, Stat, periodQuery } from "../ui";
import { ReferralLinkCard } from "./referral-link-card";

interface Dash {
  performed:number; upcoming:number;
  period: { from: string; to: string }; updatedAt: string; visitorCountPartial: boolean;
  funnel: { accesses: number; visits: number | null; provisional: number; confirmed: number; paid: number; fullyRefunded: number; cancelled: number; estimatedCommissionNet: number };
  confirmed: { count: number; baseNet: number; commissionNet: number; commissionTaxRef: number };
  balance: { unpaidNet: number; unpaidTaxRef: number; paid: number };
}

export function HotelDashboard() {
  const { hotel, me, lang } = usePortal();
  const D = t().dashboard, en = lang !== "ja", access = partnerAccess(hotel, me.memberships);
  const [period, setPeriod] = useState<{ period?: string; from?: string; to?: string }>({ period: "this_month" });
  const [loaded, setLoaded] = useState<{ key: string; value: Dash } | null>(null), [err, setErr] = useState<{ key: string; text: string } | null>(null);
  const [retry, setRetry] = useState(0);
  const key = `${hotel?.id ?? ""}|${periodQuery(period)}|${retry}`;
  useEffect(() => {
    if (!hotel) return;
    let live = true;
    api<Dash>("GET", `hotel/dashboard?hotel=${hotel.id}&${periodQuery(period)}`).then((value) => { if (live) setLoaded({ key, value }); }).catch((e) => { if (live) setErr({ key, text: errorText(e) }); });
    return () => { live = false; };
  }, [hotel, period, key]);
  const data = loaded?.key === key ? loaded.value : null;
  const bookingLink = data ? `/partner/reservations/?from=${data.period.from}&to=${data.period.to}` : "/partner/reservations/";
  return <>
    <div className="pt-period-bar"><span className="pt-small pt-muted">{tx("集計期間 · 日本時間", "Reporting period · JST", "Periodo del informe · JST")}</span><PeriodPicker value={period} onChange={setPeriod}/></div>
    {err?.key === key ? <><Notice tone="bad">{err.text}</Notice><Button kind="secondary" onClick={() => setRetry((v) => v + 1)}>{tx("再読み込み", "Try again", "Reintentar")}</Button></> : !data ? <Loading/> : <>
      <div className="pt-kpis pt-kpis-five">
        <Stat label={D.visits} value={data.funnel.visits ?? "—"} note={tx("同じブラウザは7日間で1人", "Same browser · counted once in 7 days", "Mismo navegador · se cuenta una vez cada 7 días")} help={<><p>{helpText("visits", en)}</p>{data.visitorCountPartial && <p>{D.visitsPartial}</p>}</>}/>
        <Stat label={D.provisional} value={data.funnel.provisional} note={tx("予約確定待ち・予約受付日で集計", "Awaiting confirmation · by booking date", "Pendientes de confirmación · por fecha de reserva")} href={bookingLink} help={<p>{helpText("pending", en)}</p>}/>
        <Stat label={D.confirmed} value={data.funnel.confirmed} note={tx("実施済みを含む・予約受付日で集計", "Includes completed · by booking date", "Incluye las completadas · por fecha de reserva")} href={bookingLink} help={<p>{helpText("confirmed", en)}</p>}/>
        <Stat label={tx("実施済み件数", "Completed experiences", "Experiencias completadas")} value={data.performed} note={tx("対象期間の実施日で集計", "By performance date", "Por fecha de realización")}/>
        <Stat label={tx("今月の実施予定件数", "Upcoming this month", "Próximas este mes")} value={data.upcoming} note={tx("本日から今月末までの確定予約", "Confirmed · today through month-end (JST)", "Confirmadas · de hoy a fin de mes (JST)")}/>
        <Stat label={tx("確定コミッション（税抜）", "Confirmed commission (excl. tax)", "Comisión confirmada (sin impuestos)")} value={yen(data.confirmed.commissionNet)} note={tx("実施済み分・実施日で集計", "Performed experiences · by performance date", "Experiencias realizadas · por fecha de realización")} tone="accent" href={`/partner/reservations/?experienceFrom=${data.period.from}&experienceTo=${data.period.to}`} help={<p>{helpText("earned", en)}</p>}/>
      </div>
      {data.visitorCountPartial && <p className="pt-small pt-muted">{D.visits}: {D.visitsPartial}</p>}
      <div className="pt-dashboard-columns">
        <Card title={D.funnel} actions={<Link className="pt-inline-link" href={bookingLink}>{tx("予約明細を見る", "View bookings", "Ver reservas")}<ArrowRight size={15}/></Link>}>
          <dl className="pt-metric-list">
            {[[D.accesses, data.funnel.accesses, D.accessesNote], [D.paid, data.funnel.paid, D.fullyRefunded(data.funnel.fullyRefunded)], [D.cancelled, data.funnel.cancelled, ""]].map(([name, value, note]) => <div key={String(name)}><dt>{name === D.accesses || name === D.paid ? <TermLabel label={String(name)} term={name === D.accesses ? "opens" : "payment"} en={en}/> : name}<small>{note}</small></dt><dd>{value === null ? "—" : Number(value).toLocaleString()}</dd></div>)}
          </dl>
        </Card>
        <Card title={tx("実績の見方", "How to read your results", "Cómo leer sus resultados")}>
          <p className="pt-small pt-muted">{tx("仮予約中・予約確定は予約受付日、確定コミッションは体験の実施日を基に、選択した期間で集計します。", "Booking counts use the date received. Confirmed commission uses the date the experience was performed.", "El número de reservas usa la fecha de recepción. La comisión confirmada usa la fecha en que se realizó la experiencia.")}</p>
          <p className="pt-note-box">{D.note}</p>
          {access.settlement && <Link className="pt-inline-link" href="/partner/settlement/">{tx("支払い予定・履歴を確認する", "View payment schedule & history", "Ver calendario e historial de pagos")}<ArrowRight size={15}/></Link>}
        </Card>
      </div>
      <p className="pt-small pt-muted">{D.period(data.period.from, data.period.to, jst(data.updatedAt))}</p>
    </>}
    {access.refer && <ReferralLinkCard />}
  </>;
}
