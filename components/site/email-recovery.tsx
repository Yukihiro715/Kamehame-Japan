"use client";
import "./email-recovery.css";

import { useState } from "react";
import type { Lang } from "@/lib/i18n";
import { EmailInput } from "./email-input";

const labels = {
  en: ["Contact email", "Change email", "Resend acknowledgement", "Save and send", "Cancel", "Check your spam folder too.", "Email submitted for delivery.", "Please wait a minute and try again.", "Please contact", "Enter a valid email."],
  ko: ["Contact email", "Change email", "Resend acknowledgement", "Save and send", "Cancel", "Check your spam folder too.", "Email submitted for delivery.", "Please wait a minute and try again.", "Please contact", "Enter a valid email."],
  ja: ["連絡先メール", "アドレスを変更", "受付メールを再送", "変更して送信", "キャンセル", "迷惑メールフォルダもご確認ください。", "送信を受け付けました。", "1分後にもう一度お試しください。", "お問い合わせ先", "メールアドレスをご確認ください。"],
  es: ["Correo de contacto", "Cambiar correo", "Reenviar acuse de recibo", "Guardar y enviar", "Cancelar", "Revisa también el correo no deseado.", "Envío solicitado.", "Vuelve a intentarlo en un minuto.", "Contacta con", "Revisa la dirección."],
  fr: ["Adresse e-mail", "Modifier l’adresse", "Renvoyer l’accusé de réception", "Enregistrer et envoyer", "Annuler", "Vérifiez vos indésirables.", "Envoi demandé.", "Réessayez dans une minute.", "Contactez", "Vérifiez votre adresse."],
  "zh-tw": ["聯絡信箱", "更改信箱", "重寄收件通知", "儲存並寄出", "取消", "請查看垃圾郵件匣。", "已提交寄送要求。", "請稍等一分鐘後再試。", "請聯絡", "請確認電子郵件地址。"],
};

export interface RecoveryInfo { email: string; token?: string; session?: string }
export function EmailRecovery({ lang, info }: { lang: Lang; info: RecoveryInfo }) {
  const [label, edit, resend, save, cancel, hint, sent, wait, help, invalid] = labels[lang];
  const [address, setAddress] = useState(info.email.trim());
  const [draft, setDraft] = useState(address);
  const [editing, setEditing] = useState(false);
  const [changed, setChanged] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [closed, setClosed] = useState(!info.token);

  async function send() {
    if (busy || closed) return;
    const email = (editing ? draft : address).trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setMessage(invalid); return; }
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/email-recovery", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ token: info.token, session: info.session, email }),
      });
      if (response.ok) {
        if (email.toLowerCase() !== address.toLowerCase()) setChanged(true);
        setAddress(email);
        setEditing(false);
        setMessage(sent);
      } else if (response.status === 429) setMessage(wait);
      else if (response.status === 400) setMessage(invalid);
      else setClosed(true);
    } catch { setClosed(true); }
    finally { setBusy(false); }
  }

  return (
    <div className="email-recovery" data-clarity-mask="True">
      <strong>{label} · {address}</strong>
      {closed ? <p>{help} <a href="mailto:hello@kamehame-japan.com">hello@kamehame-japan.com</a></p> :
        <>
          {editing && <label>{label}<EmailInput lang={lang} initial={address} onValue={setDraft} name="corrected_email" required /></label>}
          <div>
            {!changed && <button type="button" disabled={busy} onClick={() => { setDraft(address); setEditing(!editing); setMessage(""); }}>{editing ? cancel : edit}</button>}
            <button type="button" disabled={busy} onClick={send}>{busy ? "…" : editing ? save : resend}</button>
          </div>
          <small role="status">{message || hint}</small>
        </>}
    </div>
  );
}
