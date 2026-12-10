"use client";

import { quote, type PricingView } from "@/lib/pricing";
import { caseCommissionGross } from "@/lib/referral/money";
import { earliestPartnerDate, firstOpenDate, timesFor, type BookingSchedule } from "@/lib/booking-schedule";
import { BookingGuide, startingChoice } from "./booking-guide";
import { validChoice, type GuideChoice, type GuideRules } from "@/lib/portal/guide-rules";
import { CaseDate } from "./case-date";
import { Nationality } from "./nationality";
import { addLocalDemoCase } from "./demo-cases";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api, errorText, yen } from "../client";
import { portalLang, t, tx } from "../i18n";
import { usePortal } from "../shell";
import { Button, Card, Field, Loading, Notice } from "../ui";
import { extraLabel, optionLabel, type ExtraField } from "../case-common";

interface Option {
  pricing?: PricingView;
  schedule?: BookingSchedule;
  dates?: { date: string; times: string[] }[];
  startTimes?: string[];
  slug: string;
  title: string;
  titleEn: string;
  area: string | null;
  duration: string | null;
  group: string | null;
  price: string | null;
  bookingMode: string;
  guideRules:GuideRules; extraFields: ExtraField[];
}
interface Options {
  experiences: Option[];
  members: {
    userId: string;
    email: string;
    name: string | null;
    role: string;
  }[];
  me: string;
}

/** Register a case (要件 5-1): the experience or a free consultation, the wishes, the customer's name and contact, the partner's own reference. */
export function HotelCaseNew({ experience }: { experience?: string } = {}) {
  const router = useRouter();
  const { hotel, me } = usePortal();
  const K = t().cases,
    S = t().status,
    en = portalLang() !== "ja";
  const [opt, setOpt] = useState<Options | null>(null),
    [err, setErr] = useState<string | null>(null),
    [busy, setBusy] = useState(false),
    [denied, setDenied] = useState(false);
  const [f, setF] = useState({
    kind: "experience",
    experience: "",
    preferredDate: "",
    altDates: "",
    timePref: "",
    guests: "2",
    lang: "en",
    requirements: "",
    customerName: "",
    customerEmail: "",
    customerCountry: "",
    partnerRef: "",
    assigneeUserId: "",
  });
  const [previousCase, setPreviousCase] = useState("");
  const [extra, setExtra] = useState<Record<string, string>>({});
  const [guideInput,setGuideInput] = useState<{slug:string;choice:GuideChoice} | null>(null);
  const [wantsGuide, setWantsGuide] = useState(false);
  const [selectedGuestCase, setSelectedGuestCase] = useState("");
  const [guestSuggestions, setGuestSuggestions] = useState<{ query: string; rows: {id:string;customerName:string;publicRef:string;customerContact:string}[] } | null>(null);
  const [childAges, setChildAges] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const guestQuery = f.customerName.trim().toLocaleLowerCase();
  const siteId = hotel?.id;
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) =>
    setF((v) => ({ ...v, [k]: e.target.value }));
  useEffect(() => {
    if (!hotel) return;
    const previous = new URLSearchParams(window.location.search).get(
      "previousCase",
    );
    const prior = previous
      ? api<{ case: { site_id: string; customer_name: string; customer_email: string | null; customer_country: string | null } }>(
          "GET",
          "hotel/cases/" + encodeURIComponent(previous),
        )
      : Promise.resolve(null);
    Promise.all([
      prior,
      api<Options>("GET", `hotel/case-options?hotel=${hotel.id}`),
    ])
      .then(([prior, o]) => {
        if (prior && prior.case.site_id !== hotel.id) throw new Error(tx("元の案件と同じ拠点を選んでください。", "Choose the site associated with the original case.", "Seleccione la sede del caso original."));
        if (prior && previous) {
          setPreviousCase(previous);
          setF((v) => ({
            ...v,
            customerName: prior.case.customer_name,
            customerEmail: prior.case.customer_email ?? "",
            customerCountry: prior.case.customer_country ?? "",
          }));
        }
        setOpt(o);
        const pre =
          experience ??
          new URLSearchParams(window.location.search).get("experience");
        setF((v) => ({
          ...v,
          experience:
            pre && o.experiences.some((x) => x.slug === pre) ? pre : "",
          assigneeUserId: o.me,
        }));
      })
      .catch((e) => {
        if ((e as { status?: number }).status === 403) setDenied(true);
        else setErr(errorText(e));
      });
  }, [hotel, experience]);
  useEffect(() => {
    if (!siteId || me.demo || previousCase || !showSuggestions) return;
    let active = true;
    const timer = setTimeout(() => {
      const search = new URLSearchParams({ hotel: siteId, q: guestQuery, limit: "20" });
      void api<{ rows: { id:string;customerName:string;publicRef:string;customerContact:string }[] }>("GET", `hotel/cases?${search}`).then(({ rows }) => {
        if (!active) return;
        const seen = new Set<string>();
        const matches = rows.filter(r => {
          const key = JSON.stringify([r.customerName, r.customerContact]);
          if (seen.has(key) || !r.customerName.toLocaleLowerCase().includes(guestQuery)) return false;
          seen.add(key);
          return true;
        });
        setGuestSuggestions({ query: guestQuery, rows: matches.slice(0, 6) });
      }).catch(() => { /* New names remain available as free text if suggestions fail. */ });
    }, 250);
    return () => { active = false; clearTimeout(timer); };
  }, [siteId, me.demo, previousCase, guestQuery, showSuggestions]);
  if (denied) return <Notice tone="warn">{K.noAccess}</Notice>;
  if (err && !opt) return <Notice tone="bad">{err}</Notice>;
  if (!opt || !hotel) return <Loading />;
  const chosen =
    f.kind === "experience"
      ? opt.experiences.find((x) => x.slug === f.experience)
      : null;
  const guide = chosen ? guideInput?.slug===chosen.slug ? guideInput.choice : startingChoice(chosen.guideRules) : undefined;
  const schedule = chosen?.schedule;
  const earliest = schedule && !schedule.paused ? firstOpenDate(schedule, earliestPartnerDate(schedule)) : undefined;
  const times = schedule ? timesFor(schedule, f.preferredDate) : [];
  const fields = (chosen?.extraFields ?? []).filter(x=>x.key!=="interpreter");
  const adults = Number(f.guests);
  const maxChildren = 99 - Math.max(0, Math.min(99, Math.trunc(adults) || 0));
  const party = adults + childAges.length;
  const estimate = Number.isInteger(party) && party > 0 && chosen?.pricing ? quote(chosen.pricing, "", party, f.preferredDate)?.total : null;
  const commission = estimate ? caseCommissionGross(estimate) : null;
  const submit = async () => {
    if (busy) return;
    if (!f.customerName.trim()) {
      setErr(t().errors.customer_name_required);
      return;
    }
    if (!f.preferredDate) { setErr(tx("希望日を選択してください。", "Choose the preferred date.", "Elija la fecha preferida.")); return; }
    if (!f.timePref.trim()) { setErr(tx("時間帯を選択してください。", "Choose the preferred time.", "Elija la hora preferida.")); return; }
    if (!f.guests || !Number.isInteger(adults) || adults < 0 || party < 1 || party > 99) { setErr(tx("人数を入力してください。", "Enter the number of guests.", "Indique el número de personas.")); return; }
    if (chosen && guide && !validChoice(chosen.guideRules,guide)) { setErr(tx("ガイドの手配元と通訳言語を確認してください。","Check guide arrangements and language.","Revise los datos del guía.")); return; }
    setBusy(true);
    setErr(null);
    const requirements = !chosen && wantsGuide ? ["ガイド希望", f.requirements.trim()].filter(Boolean).join("\n") : f.requirements;
    try {
      if (me.demo) {
        const id = "local-" + crypto.randomUUID();
        addLocalDemoCase({
          id,
          publicRef: "DEMO-" + id.slice(6, 14).toUpperCase(),
          experienceSlug: f.experience,
          experienceTitle: chosen?.title ?? K.kindFree,
          experienceTitleEn: chosen?.titleEn ?? K.kindFree,
          customerName: f.customerName.trim(),
          preferredDate: f.preferredDate,
          guests: String(party),
          timePref: f.timePref,
          updatedAt: new Date().toISOString(),
          altDates: f.altDates, guide, lang: f.lang, requirements: [requirements, childAges.length ? `大人 ${f.guests}名・子ども ${childAges.length}名（${childAges.join("、")}歳）` : ""].filter(Boolean).join("\n"), customerEmail: f.customerEmail, customerCountry: f.customerCountry, partnerRef: f.partnerRef,
          assignee: opt.members.find((m) => m.userId === f.assigneeUserId)?.name ?? opt.members.find((m) => m.userId === f.assigneeUserId)?.email ?? "",
          extra: Object.fromEntries(fields.filter((x) => extra[x.key]).map((x) => [extraLabel(x), x.type === "select" ? (optionLabel(x.options?.find((o) => o.value === extra[x.key]) ?? { value: extra[x.key], label: extra[x.key] })) : extra[x.key]])),
          area: chosen?.area ?? null, price: chosen?.price ?? null,
        });
        router.push("/partner/cases/?demo=" + id);
        return;
      }
      const r = await api<{ id: string }>("POST", "hotel/cases", {
        hotel: hotel.id,
        ...f,
        guide,
        lang: chosen ? undefined : f.lang,
        requirements,
        previousCase: previousCase || selectedGuestCase,
        guests: party, adults: Number(f.guests), childAges: childAges.map(Number),
        altDates: f.altDates,
        extra,
      });
      router.push(`/partner/cases/${encodeURIComponent(r.id)}/`);
    } catch (e) {
      setErr(errorText(e));
      setBusy(false);
    }
  };
  const required = (label: string) => (
    <>
      {label}
      <span className="pt-required">{tx("必須", "Required", "Obligatorio")}</span>
    </>
  );
  const optional = (label: string) => label + (tx("（任意）", " (optional)", " (opcional)"));
  return (
    <form
      className="pt-request-form"
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      {previousCase && <Notice>{tx(`${f.customerName} 様に体験を追加します。`, `Adding an experience for ${f.customerName}.`, `Añadiendo una experiencia para ${f.customerName}.`)}</Notice>}
      <p className="pt-page-description">
        {tx("お客様のご希望をお知らせください。運営が空き確認と見積もりを行います。この登録だけで予約は確定しません。", "Tell us what your guest would like. We will check availability and prepare a quote. This request does not confirm a booking.", "Cuéntenos qué desea su huésped. Comprobaremos la disponibilidad y prepararemos un presupuesto. Esta solicitud no confirma una reserva.")}
      </p>
      <Card title={K.wishes}>
        {schedule?.paused ? <Notice>{tx("この体験の予約受付は停止中です。", "Bookings are paused for this experience.", "Las reservas están suspendidas para esta experiencia.")}</Notice>
          : earliest && <p className="pt-small pt-muted">{tx(`最短のリクエスト可能日：${earliest}（日本時間）。空席はサポートが確認します。`, `First requestable date: ${earliest} (Japan time). Support will confirm availability.`, `Primera fecha para solicitar: ${earliest} (hora de Japón). Soporte confirmará las plazas.`)}</p>}
        <div className="pt-form">
          {!experience && (
            <Field label={K.kind}>
              <select
                value={f.kind}
                onChange={(e) => {
                  setGuideInput(null);
                  setF({ ...f, kind: e.target.value, preferredDate: "", altDates: "", timePref: "" });
                  setExtra({});
                }}
              >
                <option value="experience">{K.kindExperience}</option>
                <option value="free">{K.kindFree}</option>
              </select>
            </Field>
          )}
          {!experience && f.kind === "experience" && (
            <Field
              label={required(K.experience)}
              hint={
                chosen
                  ? [chosen.area, chosen.duration, chosen.group, chosen.price]
                      .filter(Boolean)
                      .join(" · ")
                  : undefined
              }
            >
              <select
                required
                value={f.experience}
                onChange={(e) => {
                  setGuideInput(null);
                  setF({ ...f, experience: e.target.value, preferredDate: "", altDates: "", timePref: "" });
                  setExtra({});
                }}
              >
                <option value="">
                  {tx("体験を選択してください", "Select an experience", "Seleccione una experiencia")}
                </option>
                {opt.experiences.map((x) => (
                  <option key={x.slug} value={x.slug} disabled={x.schedule?.paused}>
                    {en ? x.titleEn : x.title}
                  </option>
                ))}
              </select>
            </Field>
          )}
          <CaseDate
            schedule={schedule}
            label={required(K.date)}
            values={f.preferredDate ? [f.preferredDate] : []}
            en={en}
            onChange={([date = ""]) => {
              const available = schedule ? timesFor(schedule, date) : [];
              setF((old) => ({
                ...old,
                preferredDate: date,
                timePref: !schedule?.startTimes?.length || available.includes(old.timePref) ? old.timePref : "",
                altDates: old.altDates
                  .split(",")
                  .filter((d) => d && d !== date)
                  .join(","),
              }));
            }}
          />
          <CaseDate
            label={optional(
              tx("代替日（最大5日）", "Alternative dates (up to 5)", "Fechas alternativas (hasta 5)"),
            )}
            values={f.altDates.split(",").filter(Boolean)}
            en={en}
            multiple
            schedule={schedule}
            exclude={f.preferredDate}
            onChange={(v) =>
              setF((old) => ({
                ...old,
                altDates: v.filter((d) => d !== old.preferredDate).join(","),
              }))
            }
          />
          <Field label={required(K.timePref)} hint={schedule?.startTimes?.length ? (tx("この体験の開始時刻から選択", "Start times offered for this experience", "Horas de inicio disponibles para esta experiencia")) : undefined}>
            {schedule?.startTimes?.length ? (
              <select value={f.timePref} required onChange={set("timePref")}>
                <option value="">{tx("時間帯を選択", "Select a time", "Seleccione una hora")}</option>
                {times.map((time) => (
                  <option key={time}>{time}</option>
                ))}
              </select>
            ) : (
              <input
                value={f.timePref}
                required
                onChange={set("timePref")}
                placeholder={K.timePh}
              />
            )}
          </Field>
          <div className="pt-field">
            <label className="pt-field-l" htmlFor="case-guests">
              {required(tx("大人（18歳以上）","Adults (18+)","Adultos (18+)"))}
            </label>
            <div className="pt-guest-stepper">
              <button
                type="button"
                className="pt-btn pt-btn-secondary"
                aria-label={tx("人数を減らす", "Fewer guests", "Menos personas")}
                disabled={adults <= 0}
                onClick={() =>
                  setF((v) => ({
                    ...v,
                    guests: String(Math.max(0, Number(v.guests) - 1)),
                  }))
                }
              >
                −
              </button>
              <input
                id="case-guests"
                type="number"
                min={0}
                max={99-childAges.length}
                inputMode="numeric"
                required
                value={f.guests}
                onChange={set("guests")}
              />
              <button
                type="button"
                className="pt-btn pt-btn-secondary"
                aria-label={tx("人数を増やす", "More guests", "Más personas")}
                disabled={party >= 99}
                onClick={() =>
                  setF((v) => ({
                    ...v,
                    guests: String(Math.min(99, Number(v.guests) + 1)),
                  }))
                }
              >
                +
              </button>
            </div>
          </div>
          <Field label={tx("子ども（0〜17歳）","Children (0–17)","Niños (0–17)")}>
            <select value={childAges.length} onChange={e => {
              const count = Number(e.target.value);
              setChildAges(old => Array.from({length: count}, (_, i) => old[i] ?? ""));
            }}>{Array.from({length: Math.max(childAges.length, maxChildren) + 1}, (_, n) => <option key={n} value={n}>{n}</option>)}</select>
          </Field>
          {childAges.map((age, i) => <Field key={i} label={required(tx(`子ども${i+1}の年齢`, `Child ${i+1} age`, `Edad del niño ${i+1}`))}>
            <select required value={age} onChange={e => setChildAges(old => old.map((a,j) => i===j ? e.target.value : a))}>
              <option value="">{tx("年齢を選択","Select age","Seleccione la edad")}</option>
              {Array.from({length:18}, (_, n) => <option key={n} value={n}>{tx(`${n}歳`,String(n),String(n))}</option>)}
            </select>
          </Field>)}
          {chosen && <div className="pt-note-box pt-form-full" aria-live="polite">
            <div>{tx("基本料金合計（税込目安）","Estimated base total incl. tax","Total base estimado con impuestos")}　<strong>{estimate ? yen(estimate) : tx("個別見積もり","On request","A consultar")}</strong></div>
            <div>{tx("コミッション（5%・税込目安）","Estimated commission incl. tax","Comisión estimada con impuestos")}　{commission === null ? tx("見積もりで確認","See quote","Ver presupuesto") : yen(commission)}</div>
            {guide?.source==="kamehame" && chosen.guideRules.fee==="quote" && <div>{tx("通訳・ガイド料：別途お見積もり","Guide or interpreter fee quoted separately","Guía o intérprete con presupuesto aparte")}</div>}
            <small>{tx("基本プランの参考額です。手配金額はサポートからの見積もりでご確認ください。","Base plan estimate. Support will confirm the price in your quote.","Estimación del plan básico. Soporte confirmará el precio en el presupuesto.")}</small>
          </div>}
          {chosen && guide ? <BookingGuide rules={chosen.guideRules} choice={guide} onChange={choice=>setGuideInput({slug:chosen.slug,choice})}/> : <>
          <Field label={optional(K.lang)}>
            <select value={f.lang} onChange={set("lang")}>
              {Object.entries(S.lang).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </Field>
          <label className="pt-check pt-guide-option">
            <input type="checkbox" checked={wantsGuide} onChange={(e) => setWantsGuide(e.target.checked)} />
            {tx("ガイドを希望する", "Request a guide", "Solicitar un guía")}
          </label></>}
          <div className="pt-form-full">
            <Field label={optional(tx("希望条件・相談事項", "Requests or questions", "Solicitudes o consultas"))}>
              <textarea
                value={f.requirements}
                onChange={set("requirements")}
                placeholder={tx("入力例：食事制限、子ども料金、貸し切り希望など条件や相談事項があればご入力ください", "For example: dietary restrictions, child pricing, or a private booking.", "Por ejemplo: restricciones alimentarias, tarifas infantiles o una reserva privada.")}
                maxLength={3900}
              />
            </Field>
          </div>
          {fields.length > 0 && (
            <div className="pt-form-full">
              <b className="pt-small">{K.extraH}</b>
            </div>
          )}
          {fields.map((x) => (
            <Field key={x.key} label={optional(extraLabel(x))}>
              {x.type === "select" ? (
                <select
                  value={extra[x.key] ?? ""}
                  onChange={(e) =>
                    setExtra((v) => ({ ...v, [x.key]: e.target.value }))
                  }
                >
                  <option value="">—</option>
                  {x.options?.map((o) => (
                    <option key={o.value} value={o.value}>
                      {optionLabel(o)}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  value={extra[x.key] ?? ""}
                  onChange={(e) =>
                    setExtra((v) => ({ ...v, [x.key]: e.target.value }))
                  }
                />
              )}
            </Field>
          ))}
        </div>
      </Card>
      <Card title={tx("お客様情報", "Guest information", "Datos del huésped")}>
        <div className="pt-form">
          <Field label={required(tx("代表者名", "Lead guest name", "Nombre del huésped principal"))}>
            <input
              readOnly={!!previousCase}
              value={f.customerName}
              onChange={e => { setSelectedGuestCase(""); set("customerName")(e); }}
              onFocus={() => setShowSuggestions(true)} onChangeCapture={() => setShowSuggestions(true)} autoComplete="off"
              maxLength={120}
              required
            />
          </Field>
          {showSuggestions && !previousCase && guestSuggestions?.query === guestQuery && !!guestSuggestions.rows.length && <div className="pt-row pt-form-full" aria-label={tx("既存のお客様","Existing guests","Clientes existentes")}>
            {guestSuggestions.rows.map(guest => <Button key={guest.id} kind="secondary" small onClick={() => {
              setF(old => ({...old, customerName:guest.customerName})); setSelectedGuestCase(guest.id); setShowSuggestions(false);
            }}>{guest.customerName} · {guest.customerContact || guest.publicRef}</Button>)}
          </div>}
          <Field
            label={optional(tx("お客様のメールアドレス", "Guest email", "Correo del huésped"))}
          >
            <input
              type="email"
              value={f.customerEmail}
              onChange={set("customerEmail")}
            />
          </Field>
          <Field label={optional(tx("国籍", "Nationality", "Nacionalidad"))}>
            <Nationality
              en={en}
              value={f.customerCountry}
              onChange={(v) => setF((o) => ({ ...o, customerCountry: v }))}
            />
          </Field>
        </div>
      </Card>
      <Card title={tx("貴社の担当者", "Partner contact", "Contacto del socio")}>
        <div className="pt-form">
          <Field label={K.assignee}>
            <select value={f.assigneeUserId} onChange={set("assigneeUserId")}>
              {opt.members.map((m) => (
                <option key={m.userId} value={m.userId}>
                  {m.name ?? m.email}
                </option>
              ))}
            </select>
          </Field>
          <Field label={K.partnerRef}>
            <input value={f.partnerRef} onChange={set("partnerRef")} />
          </Field>
        </div>
      </Card>
      {err && <Notice tone="bad">{err}</Notice>}
      <footer className="pt-case-submit">
        {hotel.partner_type === "agency" && !me.demo && <p className="pt-case-payment-note">
          {tx("仮予約は無料です。見積もりに合意して支払うと、登録済みカードに請求されます。サポートが手配を完了した時点で、予約確定をお知らせします。", "Submitting a request is free. Accepting and paying the quote charges your registered card. Support will notify you when your booking is confirmed.", "Solicitar la reserva es gratis. Al aceptar y pagar el presupuesto se cobrará a la tarjeta registrada. Soporte le avisará al confirmar la reserva.")}
        </p>}
        {!experience && (
          <Link className="pt-btn pt-btn-link" href="/partner/cases/">
            {K.backToList}
          </Link>
        )}
        <Button type="submit" disabled={busy || schedule?.paused}>
          {busy ? K.submitting : experience ? tx("仮予約する", "Request a provisional booking", "Solicitar una reserva provisional") : K.submit}
        </Button>
      </footer>
    </form>
  );
}
