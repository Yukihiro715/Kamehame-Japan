"use client";
import { tx } from "./i18n";
import { useEffect, useState } from "react";
import { api, errorText, jst } from "./client";
import { Button, Card, CopyLink, Field, Notice } from "./ui";
import type { MessageRow } from "./case-common";

type Settings = {
  mode: "default" | "auto" | "manual";
  defaultAuto: boolean;
  instructions: string;
  fileKey: string;
  url: string | null;
  hasGuestEmail: boolean;
  sentAt: string | null;
  outcome: string | null;
};
export function GuestGuide({
  path,
  operator = false,
  messages = [],
}: {
  path: string;
  operator?: boolean;
  en?: boolean;
  messages?: MessageRow[];
}) {
  const [value, setValue] = useState<Settings>();
  const [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    let live = true;
    api<Settings>("GET", path)
      .then((v) => {
        if (live) setValue(v);
      })
      .catch((e) => {
        if (live) setError(errorText(e));
      });
    return () => {
      live = false;
    };
  }, [path]);
  async function save(send = false) {
    if (!value || busy) return;
    setBusy(true);
    setNotice("");
    setError("");
    try {
      const next = await api<Settings & { attemptOutcome?: string }>(
        "POST",
        path,
        send
          ? { send: true }
          : operator
            ? {
                mode: value.mode,
                instructions: value.instructions,
                fileKey: value.fileKey,
              }
            : { mode: value.mode },
      );
      setValue(next);
      if (send && !next.sentAt) {
        setError(
          tx("案内を送信できませんでした。お客様のメールアドレスとメール配信設定を確認してください。", "Delivery did not complete. Check the guest email and mail configuration.", "El envío no se completó. Compruebe el correo del huésped y la configuración de correo."),
        );
      } else setNotice(tx("反映しました", "Saved", "Guardado"));
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Card title={tx("お客様への案内・チケット", "Guest guide & tickets", "Guía del huésped y entradas")}>
      {error && <Notice tone="bad">{error}</Notice>}
      {notice && <Notice tone="ok">{notice}</Notice>}
      {value && (
        <>
          <Field label={tx("この案件の案内送信", "Delivery for this case", "Envío para este caso")}>
            <select
              value={value.mode}
              onChange={(e) =>
                setValue({ ...value, mode: e.target.value as Settings["mode"] })
              }
            >
              <option value="default">
                {tx("アカウント設定に従う", "Use account setting", "Usar la configuración de la cuenta")}（
                {value.defaultAuto
                  ? tx("自動送信", "Automatic", "Automático")
                  : tx("個別案内", "Manual")}
                ）
              </option>
              <option value="auto">
                {tx("決済・予約確定後に自動送信", "Send automatically after payment and confirmation", "Enviar automáticamente tras el pago y la confirmación")}
              </option>
              <option value="manual">
                {tx("担当者が個別に案内", "Share manually", "Compartir manualmente")}
              </option>
            </select>
          </Field>
          {operator && (
            <>
              <Field label="アクセス・集合場所・当日のご案内">
                <textarea
                  maxLength={5000}
                  rows={5}
                  value={value.instructions}
                  onChange={(e) =>
                    setValue({ ...value, instructions: e.target.value })
                  }
                />
              </Field>
              <Field
                label="添付するチケット・案内資料"
                hint="「連絡・資料」でお客様に公開した添付ファイルから選択できます。"
              >
                <select
                  value={value.fileKey}
                  onChange={(e) =>
                    setValue({ ...value, fileKey: e.target.value })
                  }
                >
                  <option value="">添付なし</option>
                  {messages
                    .filter(
                      (m) => m.visibility === "customer" && m.attachment_key,
                    )
                    .map((m) => (
                      <option key={m.id} value={m.attachment_key!}>
                        {m.attachment_name}
                      </option>
                    ))}
                </select>
              </Field>
            </>
          )}
          {!operator && value.instructions && (
            <p className="pt-guest-instructions">{value.instructions}</p>
          )}
          {!operator && value.fileKey && (
            <a
              className="pt-inline-link"
              href={`/api/portal/hotel/case-file?download=1&key=${encodeURIComponent(value.fileKey)}`}
            >
              {tx("案内・チケットを確認", "Download guide or ticket", "Descargar la guía o la entrada")}
            </a>
          )}
          <div className="pt-row">
            <Button small disabled={busy} onClick={() => void save()}>
              {tx("設定を保存", "Save", "Guardar")}
            </Button>
            {value.url && (
              <>
                <a
                  href={value.url}
                  className="pt-btn pt-btn-secondary pt-btn-small"
                  target="_blank"
                  rel="noreferrer"
                >
                  {tx("お客様向け案内を確認", "Preview guest guide", "Vista previa de la guía")}
                </a>
                <CopyLink url={value.url} />
              </>
            )}
            {operator && value.url && value.hasGuestEmail && !value.sentAt && (
              <Button
                small
                kind="secondary"
                disabled={busy}
                onClick={() => void save(true)}
              >
                お客様にメールで送る
              </Button>
            )}
          </div>
          {!value.url && (
            <p className="pt-small pt-muted">
              {tx("決済・予約確定後、ご案内の準備ができると、お客様に共有できるリンクが表示されます。", "A shareable link is available after payment, confirmation and preparation of the guide.", "El enlace para compartir estará disponible tras el pago, la confirmación y la preparación de la guía.")}
            </p>
          )}
          {value.sentAt && (
            <p className="pt-small">
              {tx("メール送信済み", "Email sent", "Correo enviado")} · {jst(value.sentAt)}
            </p>
          )}
          {!value.hasGuestEmail && (
            <p className="pt-small pt-muted">
              {tx("メール送信にはお客様のメールアドレスが必要です。", "Add a guest email to enable delivery by email.", "Añada el correo del huésped para poder enviarla por correo.")}
            </p>
          )}
          {value.outcome &&
            ["failed", "unconfigured", "blocked"].includes(value.outcome) && (
              <Notice tone="warn">
                {tx("お客様への案内メールは送信できていません。", "Guest guide email could not be sent.", "No se pudo enviar el correo con la guía.")}
              </Notice>
            )}
        </>
      )}
    </Card>
  );
}
export function GuestGuideDefault({
  path,
  site,
}: {
  path: string;
  site?: string;
  en?: boolean;
}) {
  const [enabled, setEnabled] = useState<boolean>(),
    [busy, setBusy] = useState(false),
    [status, setStatus] = useState(""),
    [error, setError] = useState("");
  useEffect(() => {
    let live = true;
    api<{ enabled: boolean }>(
      "GET",
      path + (site ? "?hotel=" + encodeURIComponent(site) : ""),
    )
      .then((x) => {
        if (live) setEnabled(x.enabled);
      })
      .catch((e) => {
        if (live) setError(errorText(e));
      });
    return () => {
      live = false;
    };
  }, [path, site]);
  return (
    <Card title={tx("お客様への案内送信", "Guest guide delivery", "Envío de la guía al huésped")}>
      {error && <Notice tone="bad">{error}</Notice>}
      {status && <Notice tone="ok">{status}</Notice>}
      {enabled !== undefined && (
        <>
          <label className="pt-check">
            <input
              type="checkbox"
              checked={enabled}
              onChange={(e) => {
                setEnabled(e.target.checked);
                setStatus("");
              }}
            />
            {tx("決済・予約確定後、お客様に案内を自動送信する", "Automatically email the guide after payment and confirmation", "Enviar la guía por correo automáticamente tras el pago y la confirmación")}
          </label>
          <p className="pt-small pt-muted">
            {tx("案件ごとに送信方法を変更できます。", "Individual cases can override this setting.", "Cada caso puede cambiar esta configuración.")}
          </p>
          <Button
            small
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              setError("");
              try {
                await api("POST", path, { hotel: site, enabled });
                setStatus(tx("保存しました", "Saved", "Guardado"));
              } catch (e) {
                setError(errorText(e));
              } finally {
                setBusy(false);
              }
            }}
          >
            {tx("保存", "Save", "Guardar")}
          </Button>
        </>
      )}
    </Card>
  );
}
