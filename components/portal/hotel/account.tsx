"use client";
import { tx } from "../i18n";
import { PortalDialog } from "../help";
import { PersonalSettings } from "./personal-settings";
import { CardSettings } from "./card-settings";
import { useState, useEffect } from "react";
import { usePortal } from "../shell";
import { Badge, Button, Card, Field, Loading, Notice, Table } from "../ui";
import { api, errorText, jst } from "../client";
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
      </Card> : <PartnerTeam key={me.user.name} onLoaded={setTeamLoaded} site={hotel.id} lang={lang} active={hotel.status === "active"}/>)}
    </div>
  </>;
}

interface TeamMember { userId: string; name: string | null; email: string; role: string; status: string; passwordSet: number; partnerLogin: string | null }

function PartnerTeam({ site, lang, active, onLoaded }: { site: string; lang: string; active: boolean; onLoaded: (ready: boolean) => void }) {
  const [inviting, setInviting] = useState(false);
  const [mail, setMail] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [removing, setRemoving] = useState<TeamMember | null>(null);
  const [pending, setPending] = useState(false);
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
  useEffect(() => {
    const refresh = () => setVersion(v => v + 1);
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, []);
  async function manageMember(member: TeamMember, action: "resend" | "remove") {
    if (pending) return;
    setPending(true); setMail(null); setError("");
    try {
      const result = await api<{ mail?:string }>("POST", `hotel/staff/${encodeURIComponent(member.userId)}/${action}`, { hotel:site, lang });
      setRemoving(null); setMail(result.mail ?? "removed"); setVersion(v => v + 1);
    } catch (e) { setRemoving(null); setError(errorText(e)); }
    finally { setPending(false); }
  }
  return <Card title={tx("担当者アカウント", "Team accounts", "Cuentas del equipo")} actions={
    active && <Button small kind="secondary" onClick={() => { setMail(null); setInviting(true); }}>{tx("担当者を招待", "Invite member", "Invitar miembro")}</Button>
  }>
    <p className="pt-small pt-muted">{tx("管理者は担当者の招待と予約用カードの登録・変更ができます。メンバーは担当する予約・案件を管理できます。", "Administrators can invite members and manage the booking card. Members can manage their bookings and cases.", "Los administradores pueden invitar a miembros y gestionar la tarjeta de reservas. Los miembros pueden gestionar sus reservas y casos.")}</p>
    {members ? <Table compact head={[tx("氏名", "Name", "Nombre"), tx("メールアドレス", "Email", "Correo electrónico"), tx("権限", "Role", "Rol"), tx("状態", "Status", "Estado"), tx("最終ログイン","Last sign-in","Último acceso"), tx("操作","Actions","Acciones")]}
      rows={members.map((member) => [
        member.name || "—", member.email,
        member.role === "partner_manager" ? tx("管理者", "Administrator", "Administrador") : tx("メンバー", "Member", "Miembro"),
        <Badge key="status" tone={member.status === "disabled" ? "bad" : member.passwordSet ? "ok" : "warn"}>
          {member.status === "disabled" ? tx("無効", "Disabled", "Desactivado") : member.passwordSet ? tx("設定済み", "Ready", "Configurada") : tx("パスワード未設定", "Password not set", "Contraseña sin configurar")}
        </Badge>,
        member.partnerLogin ? jst(member.partnerLogin) : "—",
        member.role === "partner_agent" && <div key="actions" className="pt-row">
          {active && !member.passwordSet && member.status !== "disabled" && <Button small kind="secondary" disabled={pending} onClick={() => void manageMember(member,"resend")}>{tx("再送","Resend","Reenviar")}</Button>}
          <Button small kind="secondary" disabled={pending} onClick={() => setRemoving(member)}>{member.passwordSet ? tx("担当者を削除","Remove member","Quitar miembro") : tx("招待を取り消す","Cancel invitation","Cancelar invitación")}</Button>
        </div>,
      ])} empty={tx("担当者はまだ登録されていません。", "No team members yet.", "Aún no hay miembros.")} /> : !error && <Loading />}
    {!active && <Notice>{tx("現在、この拠点から新しい招待を送ることはできません。", "This site cannot send new invitations right now.", "Esta sede no puede enviar invitaciones nuevas en este momento.")}</Notice>}
    {inviting && <InviteMemberDialog site={site} lang={lang} onClose={() => setInviting(false)} onInvited={result => {
      setInviting(false);
      setMail(result);
      setVersion(v => v + 1);
    }}/>}
    {removing && <PortalDialog title={removing.passwordSet ? tx("担当者を削除","Remove member","Quitar miembro") : tx("招待を取り消す","Cancel invitation","Cancelar invitación")} closeInFooter={false} onClose={() => { if (!pending) setRemoving(null); }}>
      <p>{removing.name}（{removing.email}）</p><p>{tx("この拠点へのアクセスを解除します。過去の案件とチャットは保存されます。","Access to this site will end. Previous cases and messages are retained.","Se revocará el acceso a esta sede. Los casos y mensajes se conservan.")}</p>
      <div className="pt-row"><Button small kind="secondary" disabled={pending} onClick={() => setRemoving(null)}>{tx("戻る","Back","Volver")}</Button><Button small disabled={pending} onClick={() => void manageMember(removing,"remove")}>{tx("アクセスを解除","Remove access","Revocar acceso")}</Button></div>
    </PortalDialog>}
    {mail && <Notice tone={mail === "sent" || mail === "removed" ? "ok" : "warn"}>{mail === "removed" ? tx("この拠点へのアクセスを解除しました。","Site access removed.","Acceso revocado.")
      : mail === "sent" ? tx("招待メールを送信しました。","Invitation sent.","Invitación enviada.")
      : mail === "blocked" ? tx("STGでは許可された宛先にのみ送信できます。宛先の許可後に「再送」を押してください。","Staging only sends to approved recipients. Resend after approval.","En pruebas solo se permiten destinatarios autorizados. Reenvíe tras la autorización.")
      : mail === "unconfigured" ? tx("メール配信サービスが未設定です。運営に設定を依頼した後、再送してください。","Email delivery is not configured. Contact support, then resend.","Contacte con soporte para configurar el correo y reenvíe.")
      : tx("招待メールの送信に失敗しました。一覧から再送できます。","Delivery failed. Resend from the team list.","Ha fallado el envío. Reintente desde la lista.")}</Notice>}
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
  return <PortalDialog title={tx("担当者を招待", "Invite a member", "Invitar a un miembro")} className="pt-account-dialog" closeInFooter={false} onClose={() => { if (!busy) onClose(); }}>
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
