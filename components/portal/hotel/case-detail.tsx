"use client";

import { WholesaleCardPayment } from "./wholesale-card-payment";

import { GuestGuide } from "../guest-guide";
import { CaseDate } from "./case-date";
import { Nationality } from "./nationality";
import { usePortal } from "../shell";
import { AgencyProposal } from "./proposal";
import { ArrowLeft, CalendarDays, MessageCircle } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api, errorText, jst } from "../client";
import { label, t, tx } from "../i18n";
import {
  Button,
  Card,
  Field,
  Loading,
  Notice,
  ReasonAction,
} from "../ui";
import {
  CaseFacts,
  CaseLedger,
  CaseMessages,
  QuoteCard,

  caseTitle,
  type CaseDetail,
} from "../case-common";

export function HotelCaseDetail({
  id,
  inModal = false, onBack,
}: {
  id: string;
  inModal?: boolean;
  onBack?: () => void;
}) {
  const { lang, me } = usePortal();
  const en = lang !== "ja";
  const [newDate, setNewDate] = useState<string[]>([]),
    [reason, setReason] = useState(""),
    [changing, setChanging] = useState(false),
    [sending, setSending] = useState(false);
  const closeDateChange = () => { setChanging(false); setNewDate([]); setReason(""); };
  const K = t().cases,
    C = t().common;
  const [d, setD] = useState<CaseDetail | null>(null),
    [err, setErr] = useState<string | null>(null),
    [msg, setMsg] = useState<string | null>(null);
  const [edit, setEdit] = useState(false),
    [f, setF] = useState({
      customerName: "",
      customerEmail: "",
      customerPhone: "",
      customerCountry: "",
      requirements: "",
      guests: "",
    });
  const load = useCallback(
    () =>
      api<CaseDetail>("GET", `hotel/cases/${id}`)
        .then(setD)
        .catch((e) => setErr(errorText(e))),
    [id],
  );
  useEffect(() => {
    void load();
  }, [load]);
  const run = async (fn: () => Promise<unknown>, ok: string) => {
    setErr(null);
    setMsg(null);
    try {
      await fn();
      setMsg(ok);
      await load();
    } catch (e) {
      setErr(errorText(e));
    }
  };
  if (!d) return err ? <Notice tone="bad">{err}</Notice> : <Loading />;
  const c = d.case;
  const editGuest = () => {
    setF({
      customerName: c.customer_name,
      customerEmail: c.customer_email ?? "",
      customerPhone: c.customer_phone ?? "",
      customerCountry: c.customer_country ?? "",
      requirements: c.requirements ?? "",
      guests: c.guests ? String(c.guests) : "",
    });
    setEdit(true);
  };
  const open = ![
    "paid",
    "confirmed",
    "performed",
    "cancelled",
    "unavailable",
  ].includes(c.displayStatus);
  const current = d.quotes.find((q) => ["shared", "paid"].includes(q.status));
  const confirmed = ["confirmed", "performed"].includes(c.displayStatus);
  const closed = ["cancelled", "unavailable"].includes(c.displayStatus);
  const auth = current?.authorization;
  const held = auth?.status === "requires_capture" && !auth.expired;
  const expired = auth?.expired || auth?.status === "closed" || auth?.status === "canceled";
  const cardStep = !!c.agency_pays && current?.paymentMode === "stripe" && c.displayStatus === "awaiting_payment";
  const progress = closed ? -1 : confirmed ? 3 : held || c.displayStatus === "paid" ? 2 : ["proposed", "awaiting_payment", "awaiting_customer"].includes(c.displayStatus) ? 1 : 0;
  const stages = [
    tx("受付・空き確認", "Availability", "Disponibilidad"),
    tx("条件確認", "Review terms", "Revisar condiciones"),
    tx("手配確定待ち", "Awaiting booking confirmation", "Pendiente de confirmación"),
    tx("予約確定", "Confirmed", "Reserva confirmada"),
  ];
  const status = c.displayStatus === "paid" ? stages[2] : cardStep && held ? tx("与信済み・予約確定待ち", "Authorized · awaiting confirmation", "Autorizada · pendiente de confirmación")
    : cardStep && expired ? tx("与信の再手配待ち", "Awaiting renewed authorization", "Pendiente de nueva autorización")
    : cardStep ? tx("見積もり確認待ち", "Awaiting quote approval", "Pendiente de aprobación") : label(t().status.kase, c.displayStatus);
  const next = c.displayStatus === "paid" ? tx("お支払いを受け付けました。KAMEHAMEサポートが体験先と手配を確定し、ご連絡します。", "Payment received. Support will confirm the arrangements with the venue and notify you.", "Pago recibido. Soporte confirmará la reserva con el proveedor y le avisará.") : cardStep
    ? held ? tx("KAMEHAMEサポートが予約を確定すると、登録済みカードに請求されます。", "Support will confirm the booking and charge the registered card.", "Soporte confirmará la reserva y cobrará a la tarjeta registrada.")
      : expired ? tx("KAMEHAMEサポートに条件の再発行をご依頼ください。", "Ask support to reissue the offer.", "Solicite a soporte una nueva oferta.")
      : tx("代理店のご担当者が提示条件と金額を確認し、カードの手続きに進んでください。", "Review the terms and amount, then continue to the card step.", "Revise las condiciones y el importe y continúe con la tarjeta.")
    : c.displayStatus === "received" || c.displayStatus === "checking"
      ? tx("KAMEHAMEサポートがご希望の日程と空きを確認中です。質問や追加のご希望はチャットでお知らせください。", "Support is checking your dates and availability. Send any questions in the chat.", "Soporte está comprobando las fechas y la disponibilidad. Envíe sus preguntas por el chat.")
      : c.agency_pays && c.displayStatus === "proposed" ? tx("代理店のご担当者が提示条件を確認し、チャットでご回答ください。", "Review the terms and reply in the chat.", "Revise las condiciones y responda en el chat.")
      : label(K.next, c.displayStatus, "");
  const back = tx("予約・案件管理の一覧に戻る", "Back to bookings and cases", "Volver a reservas y casos");
  const date = confirmed ? d.reservation?.experience_date || c.preferred_date : c.preferred_date;
  const Heading = inModal ? "h3" : "h1";
  return (
    <div className="pt-booking-detail">
      {inModal ? <Button kind="link" onClick={onBack}><ArrowLeft size={16}/>{back}</Button>
        : <Link className="pt-back-to-cases" href="/partner/cases/"><ArrowLeft size={16}/>{back}</Link>}
      {err && <Notice tone="bad">{err}</Notice>}
      {msg && <Notice tone="ok">{msg}</Notice>}
      <header className="pt-booking-identity">
        <div><p>{K.facts.customer}</p><Heading>{c.customer_name}</Heading><strong>{caseTitle(c)}</strong></div>
        <div className="pt-booking-day"><small><CalendarDays size={15} aria-hidden="true"/>{confirmed ? tx("実施日", "Experience date", "Fecha de la experiencia") : K.date}</small><b>{date ?? C.undecided} {c.time_pref}</b></div>
      </header>
      <section className="pt-booking-progress" aria-label={tx("予約の進捗", "Booking progress", "Progreso de la reserva")}>
        <div className="pt-case-progress-facts">
          <div><small>{tx("予約ステータス", "Booking status", "Estado de reserva")}</small><h2>{status}</h2></div>
          <div><small>{tx("支払状況", "Payment status", "Estado del pago")}</small><strong>{held ? tx("カード与信済み", "Card authorized", "Tarjeta autorizada") : label(t().status.payment, d.reservation?.payment_status ?? "unpaid")}</strong></div>
        </div>
        <p>{closed && c.status_reason ? c.status_reason : next}</p>
        {cardStep && !held && !expired && <a className="pt-inline-link" href="#booking-offer">{tx("予約条件と金額を確認する", "Review terms and amount", "Revisar condiciones e importe")} ↓</a>}
        {!closed && <ol>{stages.map((stage, index) => <li key={stage} aria-current={index === progress ? "step" : undefined} className={index < progress ? "complete" : undefined}>{stage}</li>)}</ol>}
      </section>
      <div className="pt-case-tools">
        {!me.demo && !closed && c.displayStatus !== "performed" && <Button kind="secondary" small onClick={() => changing ? closeDateChange() : setChanging(true)}>{tx("日程変更を依頼", "Request date change", "Solicitar cambio de fecha")}</Button>}
        {open && !me.demo && (
            <ReasonAction
              label={K.withdraw}
              kind="danger"
              confirmLabel={K.withdrawConfirm}
              placeholder={K.withdrawPh}
              onConfirm={(reason) =>
                run(
                  () => api("POST", `hotel/cases/${id}/cancel`, { reason }),
                  K.withdrawn,
                )
              }
            />
        )}
      </div>
      {changing && (
        <form
          className="pt-request-form pt-change-dates"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!newDate[0] || sending) return;
            setSending(true);
            await run(
              async () => {
                await api("POST", `hotel/cases/${id}/message`, {
                  body:
                    (tx("日程変更希望：", "Date change request: ", "Solicitud de cambio de fecha: ")) +
                    newDate[0] +
                    (reason ? "\n" + reason : ""),
                });
                closeDateChange();
              },
              tx("日程変更の依頼を送りました。", "Date change request sent.", "Solicitud de cambio de fecha enviada."),
            );
            setSending(false);
          }}
        >
          <CaseDate
            schedule={d.schedule}
            en={en}
            label={
              tx("変更希望日（必須）", "Preferred new date (required)", "Nueva fecha preferida (obligatorio)")
            }
            values={newDate}
            onChange={setNewDate}
          />
          <Field
            label={tx("希望時間・補足（任意）", "Details (optional)", "Detalles (opcional)")}
          >
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={1500}
            />
          </Field>
          <div className="pt-row">
            <Button type="submit" disabled={!newDate.length || sending}>
              {tx("変更を依頼する", "Send request", "Enviar solicitud")}
            </Button>
            <Button kind="link" onClick={closeDateChange}>
              {C.cancel}
            </Button>
          </div>
        </form>
      )}
      <div className="pt-booking-columns">
        <div className="pt-booking-primary">
          <Card className="pt-support-chat" title={<><MessageCircle size={20}/> {tx("KAMEHAMEサポートとのチャット", "Chat with KAMEHAME Support", "Chat con soporte KAMEHAME")}</>}>
            <CaseMessages key={id} kind="hotel" caseId={id} messages={d.messages} onPosted={load} />
          </Card>
          {d.quotes.length > 0 && <Card title={<span id="booking-offer">{tx("提示された予約条件", "Booking offer", "Condiciones de reserva")}</span>}>
            {current && <QuoteCard q={current} kind="hotel" />}
            {!me.demo && !!c.agency_pays && current?.status === "shared" && current.paymentMode === "stripe" && open && (
              <WholesaleCardPayment key={current.id} caseId={id} quote={current}
                manual={!current.hasCheckoutSession} enabled={!!d.cardAuthorizations || !!current.hasCheckoutSession} reload={load} />
            )}

            {d.quotes.some(q => q.id !== current?.id) && <details><summary>{tx("過去の提示条件", "Previous offers", "Ofertas anteriores")}</summary>{d.quotes.filter(q => q.id !== current?.id).map(q => <QuoteCard key={q.id} q={q} kind="hotel" />)}</details>}
            {!!c.agency_pays && current && <details><summary>{tx("お客様向け提案書を作成", "Create guest proposal", "Crear propuesta para el cliente")}</summary><AgencyProposal c={c} q={current} en={lang === "en"} /></details>}
          </Card>}
        </div>
        <div className="pt-booking-secondary">
          <Card title={tx("予約・お客様情報", "Booking and guest details", "Reserva y cliente")} actions={open && !me.demo && !edit && <Button kind="link" small onClick={editGuest}>{tx("編集", "Edit", "Editar")}</Button>}>
            {!edit ? (
              <CaseFacts c={c} />
            ) : (
              <div className="pt-form pt-case-edit">
                <Field label={K.customerName}>
                  <input
                    value={f.customerName}
                    onChange={(e) => setF({ ...f, customerName: e.target.value })}
                  />
                </Field>
                <Field label={K.email}>
                  <input
                    type="email"
                    value={f.customerEmail}
                    onChange={(e) => setF({ ...f, customerEmail: e.target.value })}
                  />
                </Field>
                <Field label={K.phone}>
                  <input
                    value={f.customerPhone}
                    onChange={(e) => setF({ ...f, customerPhone: e.target.value })}
                  />
                </Field>
                <Field label={tx("国籍", "Nationality", "Nacionalidad")}>
                  <Nationality
                    en={en}
                    value={f.customerCountry}
                    onChange={(v) => setF({ ...f, customerCountry: v })}
                  />
                </Field>
                <Field label={K.guests}>
                  <input
                    type="number"
                    min={1}
                    max={99}
                    value={f.guests}
                    onChange={(e) => setF({ ...f, guests: e.target.value })}
                  />
                </Field>
                <div className="pt-form-full">
                  <Field label={K.requirements}>
                    <textarea
                      value={f.requirements}
                      onChange={(e) => setF({ ...f, requirements: e.target.value })}
                    />
                  </Field>
                </div>
                <div className="pt-row pt-form-full">
                  <Button
                    onClick={() =>
                      run(async () => {
                        await api("POST", `hotel/cases/${id}/update`, {
                          customerName: f.customerName, customerEmail: f.customerEmail, customerPhone: f.customerPhone,
                          customerCountry: f.customerCountry, requirements: f.requirements,
                          guests: f.guests ? Number(f.guests) : null,
                        });
                        setEdit(false);
                      }, K.saved)
                    }
                  >
                    {C.save}
                  </Button>
                  <Button kind="link" onClick={() => setEdit(false)}>
                    {C.cancel}
                  </Button>
                </div>
              </div>
            )}
            <p className="pt-small pt-muted">
              {K.meta(jst(c.created_at), jst(c.updated_at), c.createdBy ?? "—")}
            </p>

          </Card>
          {d.reservation && <Card title={tx("決済・コミッション", "Payment and commission", "Pago y comisión")}><CaseLedger d={d} kind="hotel" /></Card>}
        </div>
      </div>
      {!me.demo && confirmed && <GuestGuide key={c.displayStatus} path={`hotel/cases/${id}/guest-guide`} />}
    </div>
  );
}
