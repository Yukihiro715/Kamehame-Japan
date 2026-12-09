"use client";
import { tx } from "../i18n";
import { CardSettings } from "./card-settings";
import { GuestGuideDefault } from "../guest-guide";
import { useState, useEffect } from "react";
import { usePortal } from "../shell";
import { Button, Card, Field, Notice } from "../ui";
import { api, errorText } from "../client";
export function PartnerAccount() {
  const { hotel, me, lang } = usePortal(),
    en = lang !== "ja";
  const [name, setName] = useState(""),
    [email, setEmail] = useState(""),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [error, setError] = useState(""),
    [version, setVersion] = useState(0);
  const [members, setMembers] = useState<
    { userId: string; name: string | null; email: string }[]
  >([]);
  const manage =
    hotel?.features?.cases &&
    me.memberships?.some(
      (m) =>
        m.role === "partner_manager" &&
        m.scopeId === hotel.id &&
        m.scopeType === "hotel",
    );
  const staff=manage&&hotel?.features?.members;
  useEffect(() => {
    if (!staff || !hotel) return;
    let live = true;
    api<{ members: typeof members }>(
      "GET",
      "hotel/case-options?hotel=" + hotel.id,
    )
      .then((r) => {
        if (live) setMembers(r.members);
      })
      .catch((e) => {
        if (live) setError(errorText(e));
      });
    return () => {
      live = false;
    };
  }, [staff, hotel, version]);
  if (!manage)
    return (
      <Notice>
        {tx("担当者登録は権限を持つ管理者が利用できます。", "Member management requires manager access.", "La gestión de miembros requiere permisos de administrador.")}
      </Notice>
    );
  return (<>
    {!me.demo && hotel?.partner_type === "agency" && <CardSettings key={hotel.id} site={hotel.id} />}
    {me.demo ? (
      <Card title={tx("お客様への案内送信", "Guest guide delivery", "Envío de la guía al huésped")}>
        <label className="pt-check">
          <input type="checkbox" checked readOnly disabled />
          {tx("決済・予約確定後、お客様に案内を自動送信する", "Automatically email the guide after payment and confirmation", "Enviar la guía por correo automáticamente tras el pago y la confirmación")}
        </label>
        <p className="pt-small pt-muted">
          {tx("デモ画面：本番アカウントではこの設定をここで保存でき、案件ごとに変更できます。案内文（集合場所・時間・持ち物など）は案件詳細で内容を確認してからお客様のメールアドレスに送信します。", "Demo: on a live account this setting is saved here, and each case can override it. The guide (meeting point, time, what to bring) is reviewed in the case detail before it is sent to the guest's e-mail address.", "Demo: en una cuenta real esta configuración se guarda aquí y cada caso puede cambiarla. La guía (punto de encuentro, hora, qué llevar) se revisa en el detalle del caso antes de enviarla al correo del huésped.")}
        </p>
      </Card>
    ) : hotel && <GuestGuideDefault path="hotel/guest-guide-settings" site={hotel.id} en={en}/>}
    {me.demo&&!staff&&<Card title={tx("担当者登録", "Team members", "Miembros del equipo")}>
      <p className="pt-small pt-muted">
        {tx("デモ画面：本番アカウントではパートナー管理者がここで担当者を登録・招待し、案件ごとに担当者を設定できます。", "Demo: on a live account a partner manager registers and invites team members here. Each case can then be assigned to a member.", "Demo: en una cuenta real, el administrador del socio registra e invita aquí a los miembros del equipo. Cada caso puede asignarse después a un miembro.")}
      </p>
    </Card>}
    {staff&&<Card title={tx("担当者登録", "Team members", "Miembros del equipo")}>
      <ul>
        {members.map((m) => (
          <li key={m.userId}>
            {m.name} {m.email}
          </li>
        ))}
      </ul>
      <form
        className="pt-form"
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy) return;
          setBusy(true);
          setError("");
          setMessage("");
          try {
            const r = await api<{ mail: string }>("POST", "hotel/staff", {
              hotel: hotel!.id,
              name,
              email,
              lang,
            });
            setMessage(
              (tx("担当者を登録しました", "Member registered", "Miembro registrado")) +
                " · " +
                r.mail,
            );
            setEmail("");
            setName("");
            setVersion((v) => v + 1);
          } catch (ex) {
            setError(errorText(ex));
          } finally {
            setBusy(false);
          }
        }}
      >
        <Field label={tx("担当者名", "Name", "Nombre")}>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </Field>
        <Field label={tx("メールアドレス", "Email", "Correo electrónico")}>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <Button type="submit" disabled={busy || me.demo}>
          {tx("登録して招待する", "Register and invite", "Registrar e invitar")}
        </Button>
      </form>
      {message && <Notice>{message}</Notice>}
      {error && <Notice tone="bad">{error}</Notice>}
    </Card>}
  </>);
}
