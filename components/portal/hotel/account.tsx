"use client";
import { tx } from "../i18n";
import { PortalDialog } from "../help";
import { PersonalSettings } from "./personal-settings";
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
  if (!manage) return <PersonalSettings />;
  const showCard = !me.demo && hotel?.partner_type === "agency";
  const ready = me.demo || (teamLoaded && (!showCard || cardLoaded));
  return <>
    {!ready && <Loading />}
    <div className="pt-account-panels" hidden={!ready}>
      <PersonalSettings />
      {showCard && <div id="booking-card"><CardSettings site={hotel.id} onLoaded={setCardLoaded} /></div>}
      {hotel && (me.demo ? <Card title={tx("担当者アカウント", "Team accounts", "Cuentas del equipo")}>
        <p className="pt-small pt-muted">
          {tx("本番アカウントでは、管理者がメンバーを招待できます。", "Administrators can invite team members on a live account.", "Los administradores pueden invitar a miembros en una cuenta real.")}
        </p>
      </Card> : <PartnerTeam onLoaded={setTeamLoaded} site={hotel.id} lang={lang} active={hotel.status === "active"}/>)}
    </div>
  </>;
}

interface TeamMember { userId: string; name: string | null; email: string; role: string; status: string; passwordSet: number }

function PartnerTeam({ site, lang, active, onLoaded }: { site: string; lang: string; active: boolean; onLoaded: (ready: boolean) => void }) {
  const [inviting, setInviting] = useState(false);
  const [mail, setMail] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const [members, setMembers] = useState<TeamMember[] | null>(null);
  useEffect(() => {
    let live = true;
    api<{ members: TeamMember[] }>("GET", `hotel/staff?hotel=${encodeURIComponent(site)}`)
      .then((r) => { if (live) { setMembers(r.members); setError(""); } })
      .catch((e: unknown) => { if (live) setError(errorText(e)); })
      .finally(() => { if (live) onLoaded(true); });
    return () => { live = false; };
  }, [site, version, onLoaded]);
  return <Card title={tx("担当者アカウント", "Team accounts", "Cuentas del equipo")} actions={
    active && <Button small kind="secondary" onClick={() => { setMail(null); setInviting(true); }}>{tx("担当者を招待", "Invite member", "Invitar miembro")}</Button>
  }>
    <p className="pt-small pt-muted">{tx("管理者は担当者の招待と予約用カードの登録・変更ができます。メンバーは担当する予約・案件を管理できます。", "Administrators can invite members and manage the booking card. Members can manage their bookings and cases.", "Los administradores pueden invitar a miembros y gestionar la tarjeta de reservas. Los miembros pueden gestionar sus reservas y casos.")}</p>
    {members ? <Table compact head={[tx("氏名・メールアドレス", "Name and email", "Nombre y correo"), tx("権限", "Role", "Rol"), tx("状態", "Status", "Estado")]}
      rows={members.map((member) => [
        <span key="member">{member.name && <>{member.name}<br/></>}{member.email}</span>,
        member.role === "partner_manager" ? tx("管理者", "Administrator", "Administrador") : tx("メンバー", "Member", "Miembro"),
        <Badge key="status" tone={member.status === "disabled" ? "bad" : member.passwordSet ? "ok" : "warn"}>
          {member.status === "disabled" ? tx("無効", "Disabled", "Desactivado") : member.passwordSet ? tx("設定済み", "Ready", "Configurada") : tx("初回設定待ち", "Setup pending", "Configuración pendiente")}
        </Badge>,
      ])} empty={tx("担当者はまだ登録されていません。", "No team members yet.", "Aún no hay miembros.")} /> : !error && <Loading />}
    {!active && <Notice>{tx("現在、この拠点から新しい招待を送ることはできません。", "This site cannot send new invitations right now.", "Esta sede no puede enviar invitaciones nuevas en este momento.")}</Notice>}
    {inviting && <InviteMemberDialog site={site} lang={lang} onClose={() => setInviting(false)} onInvited={result => {
      setInviting(false);
      setMail(result);
      setVersion(v => v + 1);
    }}/>}
    {mail === "sent" && <Notice tone="ok">{tx("招待メールを送信しました。", "Invitation sent.", "Se envió la invitación.")}</Notice>}
    {mail && mail !== "sent" && <Notice tone="warn">{tx("担当者を登録しましたが、招待メールを送信できませんでした。アドレスを確認して再度お試しください。", "The account was added, but the invitation could not be sent. Check the address and try again.", "Se agregó la cuenta, pero no se pudo enviar la invitación. Compruebe la dirección e inténtelo de nuevo.")}</Notice>}
    {error && <Notice tone="bad">{error}</Notice>}
  </Card>;
}

function InviteMemberDialog({ site, lang, onClose, onInvited }: {
  site: string; lang: string; onClose: () => void; onInvited: (mail: string) => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return <PortalDialog title={tx("担当者を招待", "Invite a member", "Invitar a un miembro")} className="pt-team-invite" closeInFooter={false} onClose={() => { if (!busy) onClose(); }}>
    <form onSubmit={async e => {
      e.preventDefault();
      if (busy || !name.trim()) return;
      setBusy(true);
      setError("");
      try {
        const result = await api<{ mail: string }>("POST", "hotel/staff", { hotel: site, name: name.trim(), email: email.trim(), lang });
        onInvited(result.mail);
      } catch (ex) {
        setError(errorText(ex));
        setBusy(false);
      }
    }}>
      <p className="pt-small pt-muted">{tx("メンバーとして招待します。入力したメールアドレスに招待メールを送ります。", "An invitation to join as a member will be sent to this email address.", "Se enviará una invitación para unirse como miembro a este correo.")}</p>
      <Field label={tx("担当者名", "Name", "Nombre")}><input autoComplete="off" required maxLength={120} value={name} onChange={e => setName(e.target.value)} /></Field>
      <Field label={tx("メールアドレス", "Email", "Correo electrónico")}><input type="email" required maxLength={254} value={email} onChange={e => setEmail(e.target.value)} /></Field>
      {error && <Notice tone="bad">{error}</Notice>}
      <div className="pt-row">
        <Button kind="secondary" disabled={busy} onClick={onClose}>{tx("キャンセル", "Cancel", "Cancelar")}</Button>
        <Button type="submit" disabled={busy || !name.trim() || !email.trim()}>{busy ? tx("送信中…", "Sending…", "Enviando…") : tx("招待メールを送信", "Send invitation", "Enviar invitación")}</Button>
      </div>
    </form>
  </PortalDialog>;
}
