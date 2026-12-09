"use client";
import { tx } from "../i18n";
import { CardSettings } from "./card-settings";
import { useState, useEffect } from "react";
import { usePortal } from "../shell";
import { Badge, Button, Card, Field, Loading, Notice, Table } from "../ui";
import { api, errorText } from "../client";
export function PartnerAccount() {
  const { hotel, me, lang } = usePortal();
  const [cardLoaded, setCardLoaded] = useState(false);
  const [teamLoaded, setTeamLoaded] = useState(false);
  const manage = hotel?.features?.cases && me.memberships?.some(
    (m) => m.role === "partner_manager" && m.scopeId === hotel.id && m.scopeType === "hotel",
  );
  if (!manage)
    return (
      <Notice>
        {tx("担当者登録は権限を持つ管理者が利用できます。", "Member management requires manager access.", "La gestión de miembros requiere permisos de administrador.")}
      </Notice>
    );
  const showCard = !me.demo && hotel?.partner_type === "agency";
  const ready = me.demo || (teamLoaded && (!showCard || cardLoaded));
  return <>
    {!ready && <Loading />}
    <div className="pt-account-panels" hidden={!ready}>
      {showCard && <div id="booking-card"><CardSettings site={hotel.id} onLoaded={setCardLoaded} /></div>}
      {hotel && (me.demo ? <Card title={tx("担当者アカウント", "Team accounts", "Cuentas del equipo")}>
        <p className="pt-small pt-muted">
          {tx("本番アカウントでは、拠点管理者が担当者を招待できます。", "Site managers can invite team members on a live account.", "Los administradores de sede pueden invitar a miembros en una cuenta real.")}
        </p>
      </Card> : <PartnerTeam onLoaded={setTeamLoaded} site={hotel.id} lang={lang} active={hotel.status === "active"}/>)}
    </div>
  </>;
}

interface TeamMember { userId: string; name: string | null; email: string; role: string; status: string; passwordSet: number }

function PartnerTeam({ site, lang, active, onLoaded }: { site: string; lang: string; active: boolean; onLoaded: (ready: boolean) => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [mail, setMail] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const [members, setMembers] = useState<TeamMember[] | null>(null);
  useEffect(() => {
    let live = true;
    api<{ members: TeamMember[] }>("GET", `hotel/staff?hotel=${encodeURIComponent(site)}`)
      .then((r) => { if (live) setMembers(r.members); })
      .catch((e: unknown) => { if (live) setError(errorText(e)); })
      .finally(() => { if (live) onLoaded(true); });
    return () => { live = false; };
  }, [site, version, onLoaded]);
  return <Card title={tx("担当者アカウント", "Team accounts", "Cuentas del equipo")}>
    <p className="pt-small pt-muted">{tx("拠点管理者は、この拠点の取り次ぎ担当者を招待できます。取り次ぎ担当者は予約・案件を扱えます。招待された方は、メールのリンクからご自身のパスワードを設定します。", "Invite a booking agent to this site. New users set their own password from the email link.", "Invite a un agente de reservas para esta sede. Los usuarios nuevos crean su contraseña desde el enlace del correo.")}</p>
    {members ? <Table compact head={[tx("氏名・メールアドレス", "Name and email", "Nombre y correo"), tx("権限", "Role", "Rol"), tx("状態", "Status", "Estado")]}
      rows={members.map((member) => [
        <span key="member">{member.name && <>{member.name}<br/></>}{member.email}</span>,
        member.role === "partner_manager" ? tx("拠点管理者", "Site manager", "Administrador de sede") : tx("取り次ぎ担当", "Booking agent", "Agente de reservas"),
        <Badge key="status" tone={member.status === "disabled" ? "bad" : member.passwordSet ? "ok" : "warn"}>
          {member.status === "disabled" ? tx("無効", "Disabled", "Desactivado") : member.passwordSet ? tx("設定済み", "Ready", "Configurada") : tx("初回設定待ち", "Setup pending", "Configuración pendiente")}
        </Badge>,
      ])} empty={tx("担当者はまだ登録されていません。", "No team members yet.", "Aún no hay miembros.")} /> : !error && <Loading />}
    {!active && <Notice>{tx("現在、この拠点から新しい招待を送ることはできません。", "This site cannot send new invitations right now.", "Esta sede no puede enviar invitaciones nuevas en este momento.")}</Notice>}
    <form className="pt-form" onSubmit={async (e) => {
      e.preventDefault();
      if (busy || !active) return;
      setBusy(true);
      setError("");
      setMail(null);
      try {
        const result = await api<{ mail: string }>("POST", "hotel/staff", { hotel: site, name, email, lang });
        setMail(result.mail);
        setEmail("");
        setName("");
        setVersion((v) => v + 1);
      } catch (ex) { setError(errorText(ex)); }
      finally { setBusy(false); }
    }}>
      <Field label={tx("担当者名", "Name", "Nombre")}>
        <input required maxLength={120} value={name} onChange={(e) => setName(e.target.value)} />
      </Field>
      <Field label={tx("メールアドレス", "Email", "Correo electrónico")}>
        <input required type="email" maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} />
      </Field>
      <Button type="submit" disabled={busy || !active}>
        {tx("担当者を招待する", "Invite team member", "Invitar al miembro")}
      </Button>
    </form>
    {mail === "sent" && <Notice tone="ok">{tx("招待メールを送信しました。", "Invitation sent.", "Se envió la invitación.")}</Notice>}
    {mail && mail !== "sent" && <Notice tone="warn">{tx("担当者を登録しましたが、招待メールを送信できませんでした。アドレスを確認して再度お試しください。", "The account was added, but the invitation could not be sent. Check the address and try again.", "Se agregó la cuenta, pero no se pudo enviar la invitación. Compruebe la dirección e inténtelo de nuevo.")}</Notice>}
    {error && <Notice tone="bad">{error}</Notice>}
  </Card>;
}
