"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { t } from "./i18n";
import { InfoHelp } from "./help";

export function Card({ title, children, actions, className = "" }: { title?: ReactNode; children: ReactNode; actions?: ReactNode; className?: string }) {
  return (
    <section className={`pt-card ${className}`}>
      {(title || actions) && <header className="pt-card-h"><h2>{title}</h2>{actions && <div className="pt-card-actions">{actions}</div>}</header>}
      {children}
    </section>
  );
}

export function Stat({ label, value, note, tone, href, help }: { label: string; value: ReactNode; note?: ReactNode; help?: ReactNode; tone?: "muted" | "accent" | "warn"; href?: string }) {
  const content = <><span className="pt-stat-l">{label}{href && <ArrowUpRight size={16} aria-hidden="true"/>}</span><b className="pt-stat-v">{value}</b>{note && <small className="pt-stat-n">{note}</small>}</>;
  const className = `pt-stat${tone ? ` pt-stat-${tone}` : ""}`;
  if (help) return <div className={className}><span className="pt-stat-l"><span>{label}</span><InfoHelp label={label}>{help}</InfoHelp></span>{href ? <Link className="pt-stat-value-link" href={href}><b className="pt-stat-v">{value}</b><ArrowUpRight size={16} aria-hidden="true"/></Link> : <b className="pt-stat-v">{value}</b>}{note && <small className="pt-stat-n">{note}</small>}</div>;
  return href ? <Link className={`${className} pt-stat-link`} href={href}>{content}</Link> : <div className={className}>{content}</div>;
}

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "ok" | "warn" | "bad" | "info" }) {
  return <span className={`pt-badge pt-badge-${tone}`}>{children}</span>;
}

export function Table({ head, rows, empty, compact }: { head: ReactNode[]; rows: ReactNode[][]; empty?: string; compact?: boolean }) {
  return (
    <div className="pt-table-wrap">
      <table className={`pt-table${compact ? " pt-table-compact" : ""}`}>
        <thead><tr>{head.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
        <tbody>
          {rows.length === 0 ? <tr><td colSpan={head.length} className="pt-empty">{empty ?? t().common.empty}</td></tr> : rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}
        </tbody>
      </table>
    </div>
  );
}

export function Field({ label, children, hint }: { label: ReactNode; children: ReactNode; hint?: ReactNode }) {
  return <label className="pt-field"><span className="pt-field-l">{label}</span>{children}{hint && <small className="pt-field-hint">{hint}</small>}</label>;
}

export function Button({ children, onClick, kind = "primary", type = "button", disabled, small }: { children: ReactNode; onClick?: () => void; kind?: "primary" | "secondary" | "danger" | "link"; type?: "button" | "submit"; disabled?: boolean; small?: boolean }) {
  return <button type={type} className={`pt-btn pt-btn-${kind}${small ? " pt-btn-small" : ""}`} onClick={onClick} disabled={disabled}>{children}</button>;
}

export function Notice({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "ok" | "warn" | "bad" }) {
  return <p role={tone === "bad" ? "alert" : "status"} className={`pt-notice pt-notice-${tone}`}>{children}</p>;
}

export function Loading({ text }: { text?: string }) { return <div className="pt-loading" role="status"><span className="pt-loading-bars" aria-hidden="true"><i/><i/><i/></span><small>{text ?? t().common.loading}</small></div>; }

export const PERIODS: [string, string][] = [["this_month", "今月"], ["last_month", "先月"], ["this_quarter", "当四半期"], ["last_quarter", "前四半期"]];

/** Preset periods plus a custom range, as query-string parts. */
export function PeriodPicker({ value, onChange }: { value: { period?: string; from?: string; to?: string }; onChange: (v: { period?: string; from?: string; to?: string }) => void }) {
  const [from, setFrom] = useState(value.from ?? ""), [to, setTo] = useState(value.to ?? "");
  return (
    <div className="pt-period">
      {PERIODS.map(([k]) => <button key={k} type="button" aria-pressed={value.period === k && !value.from} className={`pt-chip${value.period === k && !value.from ? " on" : ""}`} onClick={() => onChange({ period: k })}>{(t().period as Record<string, string>)[k]}</button>)}
      <span className="pt-period-custom">
        <input type="date" max={to || undefined} value={from} onChange={(e) => setFrom(e.target.value)} aria-label={t().period.from} />
        <span>〜</span>
        <input type="date" min={from || undefined} value={to} onChange={(e) => setTo(e.target.value)} aria-label={t().period.to} />
        <Button kind="secondary" small disabled={!from || !to || from > to} onClick={() => { if (from && to && from <= to) onChange({ from, to }); }}>{t().period.show}</Button>
      </span>
    </div>
  );
}

export const periodQuery = (v: { period?: string; from?: string; to?: string }) => (v.from && v.to ? `from=${v.from}&to=${v.to}` : `period=${v.period ?? "this_month"}`);

/** A dialog-free confirm: the action shows a reason box and a confirm button inline. */
export function ReasonAction({ label, onConfirm, kind = "secondary", placeholder, confirmLabel, extra, optionalReason = false }: { label: string; onConfirm: (reason: string) => Promise<void>; kind?: "primary" | "secondary" | "danger"; placeholder?: string; confirmLabel?: string; extra?: ReactNode; optionalReason?: boolean }) {
  const [open, setOpen] = useState(false), [reason, setReason] = useState(""), [busy, setBusy] = useState(false), [err, setErr] = useState<string | null>(null);
  if (!open) return <Button kind={kind} small onClick={() => setOpen(true)}>{label}</Button>;
  return (
    <div className="pt-reason">
      {extra}
      <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder={placeholder ?? t().common.reasonRequired} maxLength={500} />
      <Button kind={kind} small disabled={busy || (!optionalReason && !reason.trim())} onClick={async () => { setBusy(true); setErr(null); try { await onConfirm(reason.trim()); setOpen(false); setReason(""); } catch (e) { setErr(e instanceof Error ? e.message : "エラー"); } finally { setBusy(false); } }}>{confirmLabel ?? t().common.run}</Button>
      <Button kind="link" small onClick={() => setOpen(false)}>{t().common.cancel}</Button>
      {err && <small className="pt-err">{err}</small>}
    </div>
  );
}

/** Clipboard failure is visible, so the user can copy the displayed URL manually. */
export function CopyLink({ url }: { url: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  return <span className="pt-copy"><Button kind="secondary" small onClick={async () => { try { await navigator.clipboard.writeText(url); setStatus("copied"); } catch { setStatus("failed"); } }}>{t().common.copy}</Button><span role="status" className="pt-small">{status === "copied" ? t().common.copied : status === "failed" ? t().common.copyFailed : ""}</span></span>;
}
