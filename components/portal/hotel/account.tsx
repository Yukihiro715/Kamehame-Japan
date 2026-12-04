"use client";
import { GuestGuideDefault } from "../guest-guide";
import { useState, useEffect } from "react";
import { usePortal } from "../shell";
import { Button, Card, Field, Notice } from "../ui";
import { api, errorText } from "../client";
export function PartnerAccount() {
  const { hotel, me, lang } = usePortal(),
    en = lang === "en";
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
        {en
          ? "Member management requires manager access."
          : "担当者登録は権限を持つ管理者が利用できます。"}
      </Notice>
    );
  return (<>
    {me.demo ? (
      <Card title={en ? "Guest guide delivery" : "お客様への案内送信"}>
        <label className="pt-check">
          <input type="checkbox" checked readOnly disabled />
          {en
            ? "Automatically email the guide after payment and confirmation"
            : "決済・予約確定後、お客様に案内を自動送信する"}
        </label>
        <p className="pt-small pt-muted">
          {en
            ? "Demo: on a live account this setting is saved here, and each case can override it. The guide (meeting point, time, what to bring) is reviewed in the case detail before it is sent to the guest's e-mail address."
            : "デモ画面：本番アカウントではこの設定をここで保存でき、案件ごとに変更できます。案内文（集合場所・時間・持ち物など）は案件詳細で内容を確認してからお客様のメールアドレスに送信します。"}
        </p>
      </Card>
    ) : hotel && <GuestGuideDefault path="hotel/guest-guide-settings" site={hotel.id} en={en}/>}
    {me.demo&&!staff&&<Card title={en ? "Team members" : "担当者登録"}>
      <p className="pt-small pt-muted">
        {en
          ? "Demo: on a live account a partner manager registers and invites team members here. Each case can then be assigned to a member."
          : "デモ画面：本番アカウントではパートナー管理者がここで担当者を登録・招待し、案件ごとに担当者を設定できます。"}
      </p>
    </Card>}
    {staff&&<Card title={en ? "Team members" : "担当者登録"}>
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
              (en ? "Member registered" : "担当者を登録しました") +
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
        <Field label={en ? "Name" : "担当者名"}>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </Field>
        <Field label={en ? "Email" : "メールアドレス"}>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <Button type="submit" disabled={busy || me.demo}>
          {en ? "Register and invite" : "登録して招待する"}
        </Button>
      </form>
      {message && <Notice>{message}</Notice>}
      {error && <Notice tone="bad">{error}</Notice>}
    </Card>}
  </>);
}
