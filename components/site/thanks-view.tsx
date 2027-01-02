"use client";
import { geiko, teaCopy, teaPath } from "@/lib/kyoto-tea";
import { EmailRecovery } from "./email-recovery";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Clock3, CreditCard, Mail } from "lucide-react";
import { track } from "@/lib/analytics";
import { golfProcessCopy } from "@/lib/golf-booking-copy";
import { CONTACT_EMAIL } from "@/lib/contact";
import { t, type Lang } from "@/lib/i18n";
import { Fx } from "@/components/site/money";

/** What the request form hands over to this page (sessionStorage, one read). */
export interface SentEnquiry {
  kind: "guest" | "trade";
  email?: string;
  recovery?: string;
  experienceTitle?: string;
  experienceUrl?: string;
  dates?: string;
  guests?: string;
  estimate?: string;
  /** One product-specific line under the lead (e.g. the golf page's "not confirmed yet"). */
  note?: string;
  /** The enquiry_sent event, pushed here so the conversion fires on this page. */
  event: Record<string, unknown>;
}

export const SENT_KEY = "kh-enquiry-sent";

/** The confirmation after a request. It reads what the form stored, fires the
 *  conversion once (then forgets it, so a reload never counts twice), and
 *  says plainly that the request arrived and what happens next. */
export function ThanksView({ lang }: { lang: Lang }) {
  const T = t(lang);
  const K = T.thanks;
  const [sent, setSent] = useState<SentEnquiry | null>(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(SENT_KEY);
      if (!raw) return;
      sessionStorage.removeItem(SENT_KEY);
      const s = JSON.parse(raw) as SentEnquiry;
      track("enquiry_sent", s.event);
      // GA4's recommended name for the same moment; GTM may trigger on either.
      track("generate_lead", s.event);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read once from the previous page
      setSent(s);
    } catch { /* storage blocked: the generic message below still applies */ }
  }, []);

  const trade = sent?.kind === "trade";
  const golf = sent?.event?.experience === "mt-fuji-golf-day";
  const G = golfProcessCopy(lang);
  const rows = sent ? [
    [K.experience, sent.experienceTitle],
    [K.dates, sent.dates],
    [K.guests, sent.guests],
    [K.estimate, sent.estimate],
  ].filter((r): r is [string, string] => !!r[1]) : [];

  return (
    <div className="thanks">
      <div className="thanks-head">
        <span className="thanks-check" aria-hidden="true"><Check size={34} strokeWidth={3} /></span>
        <h1>{K.h}</h1>
        {sent?.email && !trade ? <EmailRecovery lang={lang} info={{ email: sent.email, token: sent.recovery }} /> :
          <p data-clarity-mask="True">{sent?.email ? K.leadEmail(sent.email) : K.lead}</p>}
        {sent?.note && <p className="thanks-note">{sent.note}</p>}
      </div>

      {rows.length > 0 && (
        <section className="thanks-card">
          <h2>{K.summaryH}</h2>
          <dl data-clarity-mask="True">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd><Fx>{v}</Fx></dd></div>)}</dl>
        </section>
      )}

      <section className="thanks-card">
        <h2>{K.nextH}</h2>
        <ol className="thanks-steps">
          <li><Clock3 size={18} /><span>{trade ? K.stepReplyTrade : golf ? G.proposal : K.stepReply}</span></li>
          {!trade && <li><CreditCard size={18} /><span>{golf ? `${G.arrange} ${G.protection}` : K.stepPay}</span></li>}
          <li><Mail size={18} /><span>{K.stepSpam(CONTACT_EMAIL)}</span></li>
        </ol>
      </section>

      {sent?.event?.experience === geiko && <p className="thanks-note">
        {sent.event.tea_quote_requested ? teaCopy[lang].note : teaCopy[lang].together}{" "}
        <Link className="underlined-link" href={teaPath(lang)} data-guide="tea" data-spot="thanks">{teaCopy[lang].choose}</Link>
      </p>}
      <div className="thanks-actions">
        {sent?.experienceUrl && <Link className="thanks-btn" href={sent.experienceUrl}>{K.backToExperience}</Link>}
        <Link className="thanks-btn primary" href={`/${lang}/experiences/`}>{K.browse} <ArrowRight size={16} /></Link>
      </div>
    </div>
  );
}
