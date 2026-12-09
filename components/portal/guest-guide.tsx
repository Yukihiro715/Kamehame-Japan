"use client";

import { useEffect, useState } from "react";
import { brochurePagesPdf, type BrochurePdfPage } from "@/lib/portal/brochure-pages-pdf";
import { pick, type PdfLang } from "@/lib/portal/lang-pick";
import { tx } from "./i18n";
import { api, errorText, jst } from "./client";
import { Button, Card, Field, Notice } from "./ui";
import type { MessageRow } from "./case-common";

type Ticket = {
  lang: PdfLang;
  reference: string;
  title: string;
  guest: string;
  date: string | null;
  time: string | null;
  guests: number | null;
};
type Settings = {
  instructions: string;
  fileKey: string;
  url: string | null;
  guestEmail: string;
  ticket: Ticket | null;
  deliveries: { destination: "guest" | "guide" | "handed_over"; recipient: string | null; status: string; updated_at: string }[];
  outcome?: string;
  legacySentAt?: string | null;
};

async function downloadTicket(ticket: Ticket, instructions: string) {
  const { lang } = ticket;
  await document.fonts.ready;
  const canvas = document.createElement("canvas");
  canvas.width = 1240;
  canvas.height = 1754;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("PDF could not be generated");
  const pages: BrochurePdfPage[] = [];
  const font = '"Noto Sans JP", "Hiragino Sans", Arial, sans-serif';
  let y = 0;
  function startPage() {
    ctx!.fillStyle = "#fff";
    ctx!.fillRect(0, 0, canvas.width, canvas.height);
    ctx!.fillStyle = "#302b27";
    ctx!.font = `bold 26px ${font}`;
    ctx!.fillText("KAMEHAME JAPAN", 100, 100);
    ctx!.fillStyle = "#b74908";
    ctx!.fillRect(100, 135, 1040, 4);
    ctx!.fillStyle = "#302b27";
    y = 210;
  }
  function savePage() {
    const bytes = atob(canvas.toDataURL("image/jpeg", 0.92).split(",")[1]);
    pages.push({ jpeg: Uint8Array.from(bytes, ch => ch.charCodeAt(0)), width: canvas.width, height: canvas.height, widthPt: 595.28, heightPt: 841.89 });
  }
  function text(value: string, size = 33, bold = false) {
    const setting = `${bold ? "bold " : ""}${size}px ${font}`;
    ctx!.font = setting;
    for (const paragraph of value.split("\n")) {
      let line = "";
      for (const ch of paragraph) {
        if (line && ctx!.measureText(line + ch).width > 1040) {
          write(line);
          line = "";
        }
        line += ch;
      }
      write(line);
    }
    y += size * .4;
    function write(line: string) {
      if (y > 1610) { savePage(); startPage(); ctx!.font = setting; }
      ctx!.fillText(line, 100, y);
      y += size * 1.4;
    }
  }
  startPage();
  text(pick(lang, "予約確認書", "Booking Confirmation", "Confirmación de reserva"), 52, true);
  text(ticket.title, 39, true);
  text(`${pick(lang, "予約番号", "Booking reference", "Referencia")}  ${ticket.reference}`);
  text(`${pick(lang, "代表者", "Lead guest", "Titular")}  ${ticket.guest}`);
  if (ticket.date) text([ticket.date, ticket.time, pick(lang, "日本時間", "Japan time", "Hora de Japón")].filter(Boolean).join(" · "));
  if (ticket.guests) text(pick(lang, `${ticket.guests}名`, `${ticket.guests} guests`, `${ticket.guests} personas`));
  if (instructions) {
    y += 22;
    text(pick(lang, "当日のご案内", "Meeting and arrival details", "Detalles del encuentro"), 39, true);
    text(instructions);
  }
  savePage();
  const pdf = brochurePagesPdf(pages);
  const url = URL.createObjectURL(new Blob([new Uint8Array(pdf)], { type: "application/pdf" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `booking-${ticket.reference}.pdf`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

export function GuestGuide({ path, operator = false, messages = [] }: {
  path: string;
  operator?: boolean;
  messages?: MessageRow[];
}) {
  const [value, setValue] = useState<Settings>(),
    [destination, setDestination] = useState<"guest" | "guide" | "">(""),
    [recipient, setRecipient] = useState(""),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    let live = true;
    api<Settings>("GET", path).then(v => { if (live) setValue(v); })
      .catch(e => { if (live) setError(errorText(e)); });
    return () => { live = false; };
  }, [path]);

  async function submit(body: Record<string, string>) {
    if (busy) return;
    setBusy(true);
    setNotice("");
    setError("");
    try {
      const result = await api<Settings>("POST", path, body);
      setValue(result);
      if (result.outcome === "sent") {
        setNotice(tx("メールを送信しました。", "Email sent.", "Correo enviado."));
        setDestination("");
        setRecipient("");
      } else if (result.outcome === "blocked") {
        setError(tx("検証環境では許可リストに登録された宛先にのみ送信できます。", "Staging can send email only to allowlisted addresses.", "El entorno de pruebas solo envía a direcciones autorizadas."));
      } else if (result.outcome === "sending") {
        setNotice(tx("メールを送信中です。", "Delivery is in progress.", "Envío en curso."));
      } else if (result.outcome && result.outcome !== "handed_over") {
        setError(tx("送信できませんでした。配信設定を確認して再送してください。", "Delivery failed. Check email settings and try again.", "El envío falló. Compruebe la configuración y vuelva a intentarlo."));
      } else {
        setNotice(tx("保存しました。", "Saved.", "Guardado."));
      }
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  const alreadySent = !!value?.deliveries.some(d => d.status === "sent" && d.recipient === (destination === "guest" ? value.guestEmail : recipient).trim().toLowerCase());
  const handedOver = value?.deliveries.some(d => d.status === "handed_over");
  const files = messages.filter(m => m.visibility === "customer" && m.attachment_key);
  return (
    <Card title={operator ? "チケット・当日のご案内" : tx("チケットを渡す", "Deliver tickets", "Entregar entradas")}>
      {error && <Notice tone="bad">{error}</Notice>}
      {notice && <Notice tone="ok">{notice}</Notice>}
      {value && operator && (
        <>
          <Field label="アクセス・集合場所・当日のご案内">
            <textarea maxLength={5000} rows={5} value={value.instructions} onChange={e => setValue({ ...value, instructions: e.target.value })} />
          </Field>
          <Field label="会場発行のチケット・資料" hint="チャットで「お客様向け資料」として添付したファイルを選べます。">
            <select value={value.fileKey} onChange={e => setValue({ ...value, fileKey: e.target.value })}>
              <option value="">添付なし</option>
              {files.map(m => <option key={m.id} value={m.attachment_key!}>{m.attachment_name}</option>)}
            </select>
          </Field>
          <div><Button small disabled={busy} onClick={() => void submit({ instructions: value.instructions, fileKey: value.fileKey })}>案内を保存</Button></div>
        </>
      )}
      {value && !operator && !value.ticket && <p className="pt-small pt-muted">{tx("予約確定と決済が完了すると、チケットの送信とPDFのダウンロードができます。", "Email and PDF delivery become available after the booking is confirmed and paid.", "Podrá enviar y descargar el PDF tras confirmar y pagar la reserva.")}</p>}
      {value?.ticket && !operator && (
        <>
          <p className="pt-small pt-muted">{tx("お客様・ガイドへの送信は、この案件から行えます。", "Send to the guest or guide from this booking.", "Envíe al huésped o al guía desde esta reserva.")}</p>
          {value.instructions && <p className="pt-guest-instructions">{value.instructions}</p>}
          <div className="pt-row">
            <Button kind="secondary" onClick={() => void downloadTicket(value.ticket!, value.instructions).catch(e => setError(errorText(e)))}>
              {tx("予約確認書PDFをダウンロード", "Download confirmation PDF", "Descargar confirmación en PDF")}
            </Button>
            {value.fileKey && <a className="pt-btn pt-btn-secondary" href={`/api/portal/hotel/case-file?download=1&key=${encodeURIComponent(value.fileKey)}`}>{tx("会場のチケット・資料をダウンロード", "Download venue ticket or document", "Descargar entrada o documento del recinto")}</a>}
            <Button kind="secondary" disabled={busy || handedOver} onClick={() => void submit({ destination: "handed_over" })}>
              {handedOver ? tx("渡し済み", "Handed over", "Entregado") : tx("渡し済みにする", "Mark as handed over", "Marcar como entregado")}
            </Button>
          </div>
          <form className="pt-form" onSubmit={e => {
            e.preventDefault();
            if (destination && !alreadySent) void submit({ destination, recipient });
          }}>
            <Field label={tx("メールの送信先", "Email recipient", "Destinatario")}>
              <select required value={destination} onChange={e => setDestination(e.target.value as typeof destination)}>
                <option value="">{tx("選択してください", "Choose a recipient", "Elija un destinatario")}</option>
                <option value="guest" disabled={!value.guestEmail}>{tx("お客様", "Guest", "Huésped")}{!value.guestEmail && tx("（メール未登録）", " (no email)", " (sin correo)")}</option>
                <option value="guide">{tx("ガイド・別の宛先", "Guide or another recipient", "Guía u otro destinatario")}</option>
              </select>
            </Field>
            {destination && <Field label={tx("メールアドレス", "Email address", "Correo electrónico")}>
              <input type="email" required maxLength={200} readOnly={destination === "guest"} value={destination === "guest" ? value.guestEmail : recipient} onChange={e => setRecipient(e.target.value)} />
            </Field>}
            {destination && <div className="pt-form-full">
              <p className="pt-small">{value.ticket.title} · {[value.ticket.date, value.ticket.time].filter(Boolean).join(" · ")}</p>
              <Button type="submit" disabled={busy || alreadySent}>{alreadySent ? tx("この宛先に送信済み", "Already sent to this address", "Ya enviado a esta dirección") : tx("この宛先にチケット案内を送る", "Email the ticket link", "Enviar enlace de las entradas")}</Button>
            </div>}
          </form>
        </>
      )}
      {value?.url && <div><a href={value.url} className="pt-inline-link" target="_blank" rel="noreferrer">{tx("送信される案内を見る", "Preview the shared guide", "Ver la guía compartida")}</a></div>}
      {value?.legacySentAt && <p className="pt-small">{tx("旧案内の送信記録", "Previous guide sent", "Guía anterior enviada")} · {jst(value.legacySentAt)}</p>}
      {value && value.deliveries.length > 0 && <ul className="pt-ticket-history">
        {value.deliveries.map(d => <li key={d.recipient ?? "handed-over"}>
          {d.status === "handed_over" ? tx("渡し済み", "Handed over", "Entregado") :
            `${d.recipient} · ${d.status === "sent" ? tx("送信済み", "Sent", "Enviado") : d.status === "sending" ? tx("送信中", "Sending", "Enviando") : tx("未送信", "Not sent", "No enviado")}`} · {jst(d.updated_at)}
        </li>)}
      </ul>}
    </Card>
  );
}
