"use client";
import { useState } from "react";
import { usePortal } from "../shell";
import { api, errorText, PortalError } from "../client";
import { PasswordInput } from "../password-input";
import { Button, Card, Field, Notice } from "../ui";
import { tx } from "../i18n";
import { validNewPassword, passwordRules } from "@/lib/portal/password-policy";

export function PersonalSettings() {
  const { me, lang } = usePortal();
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  return <Card title={tx("ログイン情報", "Sign-in details", "Datos de acceso")}>
    <p>{me.user.email}</p>
    {!me.demo && <details><summary>{tx("パスワードを変更", "Change password", "Cambiar contraseña")}</summary>
      <form className="pt-form" onSubmit={async e => {
        e.preventDefault();
        if (busy) return;
        const form = e.currentTarget, input = new FormData(form);
        const password = input.get("password"), currentPassword = input.get("current");
        if (!validNewPassword(password) || password === currentPassword || password !== input.get("confirm")) {
          setError(tx("新しいパスワードと確認欄を確認してください。","Check the new password and confirmation.","Revise la nueva contraseña y su confirmación.")); return;
        }
        setBusy(true); setError("");
        try {
          await api("POST", "auth/partner-password-change", { currentPassword, password });
          form.reset(); window.location.replace("/partner/login/");
        } catch (ex) {
          setError(ex instanceof PortalError && ex.code === "password_change_invalid" ? tx("変更できませんでした。現在のパスワードを確認してください。繰り返し失敗した場合は15分後にお試しください。","Check your current password. After repeated attempts, try again in 15 minutes.","Compruebe la contraseña actual. Tras varios intentos, espere 15 minutos.") : errorText(ex));
        } finally { setBusy(false); }
      }}>
        <Field label={tx("現在のパスワード","Current password","Contraseña actual")}><PasswordInput required name="current" autoComplete="current-password" maxLength={128}/></Field>
        <Field label={tx("新しいパスワード","New password","Nueva contraseña")} hint={lang === "es" ? "Use entre 8 y 128 caracteres, con mayúsculas, minúsculas y un símbolo." : passwordRules(lang === "en")}><PasswordInput required name="password" autoComplete="new-password" minLength={8} maxLength={128}/></Field>
        <Field label={tx("新しいパスワード（確認）","Confirm new password","Confirmar contraseña")}><PasswordInput required name="confirm" autoComplete="new-password" maxLength={128}/></Field>
        <p className="pt-small">{tx("変更後はすべての端末でログアウトします。新しいパスワードでログインしてください。","All partner sessions will end. Sign in with your new password.","Se cerrarán todas las sesiones. Acceda con la nueva contraseña.")}</p>
        {error && <Notice tone="bad">{error}</Notice>}
        <Button type="submit" disabled={busy}>{tx("パスワードを変更する","Save new password","Guardar contraseña")}</Button>
      </form>
    </details>}
  </Card>;
}
