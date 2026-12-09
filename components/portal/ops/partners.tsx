"use client";

import { useEffect, useRef, useState } from "react";
import { PortalDialog } from "../help";
import { usePortal } from "../shell";
import { api, errorText } from "../client";
import { Badge, Button, Card, Field, Loading, Notice, Table } from "../ui";
import { ENTITY_KIND_JA, TAX_REGISTRATION_JA, FEATURE_JA, FEATURE_KEYS, PARTNER_TYPE_JA, SITE_KIND_JA, type Features } from "@/lib/portal/partner";

interface Entity { id: string; name: string; registration_status: string; registration_number: string | null; partner_type: string; entity_kind: string; contact_email: string | null }
interface Hotel { id: string; legal_entity_id: string; public_id: string; name: string; status: string; site_kind: string; features: Features; referrals: number; profileId: string | null }
interface Profile { id: string; legal_entity_id: string; name: string; valid_from: string; valid_to: string | null; min_payout_jpy: number; hotelIds: string[] }
interface Data { entities: Entity[]; hotels: Hotel[]; profiles: Profile[] }

const STATUS: Record<string, [string, "ok" | "warn" | "bad"]> = { active: ["提携中", "ok"], suspended: ["一時停止", "warn"], terminated: ["提携終了", "bad"] };

export function OpsPartners() {
  const { me } = usePortal();
  const [registerOpen, setRegisterOpen] = useState(false);
  const [invitation, setInvitation] = useState<{ siteId: string; company: string; name: string; email: string } | null>(null);
  const [sending, setSending] = useState(false);
  const [inviteError, setInviteError] = useState("");
  async function sendInvitation() {
    if (!invitation || sending) return;
    setSending(true);
    setInviteError("");
    try {
      const { siteId, name, email } = invitation;
      const result = await api<{ mail: string }>("POST", `ops/hotels/${siteId}/members`, { name, email, role: "partner_manager" });
      if (result.mail === "sent") {
        setMsg(`${email} に招待メールを送信しました。`);
        setInvitation(null);
      } else {
        setInviteError("アカウントを発行しましたが、招待メールを送信できませんでした。再送してください。");
      }
    } catch (e) {
      setInviteError(errorText(e));
    } finally {
      setSending(false);
    }
  }
  const [branchEntity, setBranchEntity] = useState("");
  const [bank, setBank] = useState<{name:string;value:string}|null>(null);
  const [d, setD] = useState<Data | null>(null), [err, setErr] = useState<string | null>(null), [msg, setMsg] = useState<string | null>(null);
  const [le, setLe] = useState({ name: "", address: "", registrationNumber: "", partnerType: "hotel", entityKind: "company", representativeName: "", loginEmail: "", statementEmail: "", contactEmail: "", features: { refer: true, cases: true, settlement: true, members: false } as Features });
  const creating = useRef(false);
  const [savingEntity, setSavingEntity] = useState(false);
  async function registerEntity() {
    if (creating.current || !le.name.trim()) return;
    creating.current = true;
    setSavingEntity(true);
    try {
      await run(async () => {
        const result = await api<{ site: { id: string } }>("POST", "ops/legal-entities", { ...le, withSite: true });
        setInviteError("");
        if (me.roles?.includes("ops_admin")) setInvitation({ siteId: result.site.id, company: le.name, name: le.representativeName, email: le.loginEmail.trim() });
        setRegisterOpen(false);
        setLe({ ...le, name: "", address: "", registrationNumber: "", representativeName: "", loginEmail: "", statementEmail: "", contactEmail: "" });
      }, "パートナーを登録しました。");
    } finally {
      creating.current = false;
      setSavingEntity(false);
    }
  }
  const [h, setH] = useState({ legalEntityId: "", name: "", publicId: "", siteKind: "hotel", features: { refer: true, cases: true, settlement: true, members: false } as Features });
  const [p, setP] = useState({ legalEntityId: "", name: "", hotelIds: [] as string[], validFrom: "" });
  const load = () => api<Data>("GET", "ops/partners").then(setD).catch((e) => setErr(errorText(e)));
  useEffect(() => { void load(); }, []);
  const run = async (fn: () => Promise<unknown>, ok: string) => { setErr(null); setMsg(null); try { await fn(); setMsg(ok); await load(); } catch (e) { setErr(errorText(e)); } };
  if (!d) return err ? <Notice tone="bad">{err}</Notice> : <Loading />;
  const entityName = (id: string) => d.entities.find((e) => e.id === id)?.name ?? id;
  function openBranch(entityId: string, siteKind: string) {
    setErr(null);
    setBranchEntity(entityId);
    setH({ legalEntityId: entityId, name: "", publicId: "", siteKind, features: { refer: true, cases: true, settlement: true, members: false } });
  }
  return (
    <>
      {err && <Notice tone="bad">{err}</Notice>}
      {msg && <Notice tone="ok">{msg}</Notice>}
      {invitation && <PortalDialog title="管理者に招待メールを送る" closeInFooter={false} onClose={() => { if (!sending) setInvitation(null); }}>
        <p>{invitation.company} の登録が完了しました。</p>
        <dl><dt>管理者</dt><dd>{invitation.name}</dd><dt>送信先（ログインID）</dt><dd>{invitation.email}</dd></dl>
        {inviteError && <Notice tone="warn">{inviteError}</Notice>}
        <div className="pt-row"><Button disabled={sending} onClick={sendInvitation}>{sending ? "送信中…" : "招待メールを送る"}</Button><Button kind="secondary" disabled={sending} onClick={() => setInvitation(null)}>あとで</Button></div>
      </PortalDialog>}
      <Card title="パートナーの店舗・支店一覧" actions={<Button onClick={() => { setErr(null); setRegisterOpen(true); }}>パートナー登録</Button>}>
        <Table head={["店舗・支店名", "担当者", "店舗・支店ID", "種別", "契約先", "機能", "状態", "紹介予約", "精算設定", ""]} rows={d.hotels.map((x) => [x.name, <a key="members" className="pt-btn pt-btn-secondary pt-btn-small" href={`/ops/hotels/${x.id}/#partner-accounts`}>{me.roles?.includes("ops_admin") ? "担当者を招待・管理" : "担当者を確認"}</a>, x.public_id, SITE_KIND_JA[x.site_kind as keyof typeof SITE_KIND_JA] ?? x.site_kind, entityName(x.legal_entity_id), FEATURE_KEYS.filter((k) => x.features?.[k]).map((k) => FEATURE_JA[k]).join("・") || "—", <Badge key="s" tone={STATUS[x.status]?.[1] ?? "neutral"}>{STATUS[x.status]?.[0] ?? x.status}</Badge>, x.referrals, d.profiles.find((pr) => pr.id === x.profileId)?.name ?? <span className="pt-muted">未設定</span>, <div className="pt-row" key="actions"><a href={`/ops/hotels/${x.id}/#partner-settings`}>契約情報・利用設定</a><Button kind="secondary" small onClick={() => openBranch(x.legal_entity_id, "branch")}>支店を追加</Button></div>])} empty="店舗・支店はまだ登録されていません。" />
      </Card>
      <div className="pt-contract-registration">
        {registerOpen && <PortalDialog title="パートナー登録" className="pt-partner-registration-dialog" closeInFooter={false} onClose={() => { if (!savingEntity) setRegisterOpen(false); }}>
          {err && <Notice tone="bad">{err}</Notice>}
          <form className="pt-form" onSubmit={e => { e.preventDefault(); void registerEntity(); }}>
            <Field label="種別"><select value={le.partnerType} onChange={(e) => setLe({ ...le, partnerType: e.target.value, entityKind: e.target.value === "guide" ? "individual" : le.entityKind })}>{Object.entries(PARTNER_TYPE_JA).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
            <Field label="形態"><select value={le.entityKind} onChange={(e) => setLe({ ...le, entityKind: e.target.value })}>{Object.entries(ENTITY_KIND_JA).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
            <Field label="正式名称（個人は氏名）"><input required value={le.name} onChange={(e) => setLe({ ...le, name: e.target.value })} /></Field>
            <Field label="ログイン用メールアドレス"><input type="email" required maxLength={254} value={le.loginEmail} onChange={e => setLe({ ...le, loginEmail: e.target.value })} /></Field>
            <Field label="代表者名（ログインする方）"><input required maxLength={120} value={le.representativeName} onChange={e => setLe({ ...le, representativeName: e.target.value })} /></Field>
            <Field label="精算明細の送付先メールアドレス（任意）"><input type="email" maxLength={254} value={le.statementEmail} onChange={e => setLe({ ...le, statementEmail: e.target.value })} /></Field>
            <Field label="連絡先メール（任意）"><input type="email" value={le.contactEmail} onChange={(e) => setLe({ ...le, contactEmail: e.target.value })} /></Field>
            <Field label="所在地"><input value={le.address} onChange={(e) => setLe({ ...le, address: e.target.value })} /></Field>
            <Field label="インボイス登録番号（任意）" hint="Tに続く13桁の番号を入力してください。"><input value={le.registrationNumber} onChange={(e) => setLe({ ...le, registrationNumber: e.target.value })} /></Field>
            <div className="pt-row"><Button type="submit" disabled={savingEntity || !le.name.trim() || !le.representativeName.trim() || !le.loginEmail.trim()}>{savingEntity ? "登録中…" : "登録"}</Button></div>
          </form>
        </PortalDialog>}
        <Card title="登録済みパートナー">
          <Table head={["名称", "種別", "形態", "連絡先", "インボイス登録番号", "確認状況", ""]} rows={d.entities.map((e) => [e.name, PARTNER_TYPE_JA[e.partner_type as keyof typeof PARTNER_TYPE_JA] ?? e.partner_type, ENTITY_KIND_JA[e.entity_kind as keyof typeof ENTITY_KIND_JA] ?? e.entity_kind, e.contact_email ?? "—", e.registration_number ?? "—", TAX_REGISTRATION_JA[e.registration_status] ?? "未確認", <Button key="branch" kind="secondary" small onClick={() => openBranch(e.id, "branch")}>店舗・支店を追加</Button>])} empty="なし" compact />
        </Card>
        {branchEntity && <PortalDialog className="pt-partner-registration-dialog" closeInFooter={false} onClose={() => setBranchEntity("")} title={`${entityName(branchEntity)}の店舗・支店を追加`}>
          {err && <Notice tone="bad">{err}</Notice>}
          <div className="pt-form">
            <Field label="登録する店舗・支店の種類"><select value={h.siteKind} onChange={(e) => setH({ ...h, siteKind: e.target.value })}>{Object.entries(SITE_KIND_JA).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
            <Field label="店舗・支店名（会社名・ガイド名も可）"><input value={h.name} onChange={(e) => setH({ ...h, name: e.target.value })} /></Field>
            <Field label="店舗・支店ID（任意、例 HP-0001）" hint="空欄の場合は自動で発行します。"><input value={h.publicId} onChange={(e) => setH({ ...h, publicId: e.target.value })} /></Field>
            <div className="pt-form-full pt-row">{FEATURE_KEYS.map((k) => <label key={k} className="pt-chip" style={{ cursor: "pointer" }}><input type="checkbox" checked={h.features[k]} onChange={(e) => setH({ ...h, features: { ...h.features, [k]: e.target.checked } })} /> {FEATURE_JA[k]}</label>)}</div>
            <div className="pt-row"><Button disabled={!h.legalEntityId || !h.name} onClick={() => run(async () => { await api("POST", "ops/hotels", h); setBranchEntity(""); }, "店舗・支店を登録しました。")}>追加</Button><Button kind="secondary" onClick={() => setBranchEntity("")}>キャンセル</Button></div>
          </div>
        </PortalDialog>}
      </div>
      <Card title="複数の店舗・支店の精算をまとめる">
        <p className="pt-note-box">登録時は店舗・支店ごとに精算します。同じ契約先で振込をまとめる場合は、対象の店舗・支店と適用開始日を選んでください。開始日からは、最低振込額3,000円と繰越をまとめて判定します。</p>
        <div className="pt-form">
          <Field label="契約先"><select value={p.legalEntityId} onChange={(e) => setP({ ...p, legalEntityId: e.target.value, hotelIds: [] })}><option value="">選ぶ</option>{d.entities.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}</select></Field>
          <Field label="設定名"><input value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} /></Field>
          <Field label="適用開始日"><input type="date" value={p.validFrom} onChange={(e) => setP({ ...p, validFrom: e.target.value })} /></Field>
          <div className="pt-form-full pt-row">
            {d.hotels.filter((x) => x.legal_entity_id === p.legalEntityId).map((x) => (
              <label key={x.id} className="pt-chip" style={{ cursor: "pointer" }}><input type="checkbox" checked={p.hotelIds.includes(x.id)} onChange={(e) => setP({ ...p, hotelIds: e.target.checked ? [...p.hotelIds, x.id] : p.hotelIds.filter((i) => i !== x.id) })} /> {x.name}</label>
            ))}
          </div>
          <div className="pt-row"><Button disabled={!p.legalEntityId || !p.name || p.hotelIds.length < 2} onClick={() => run(() => api("POST", "ops/profiles", p), "精算設定を作成しました。")}>一括設定を作る</Button></div>
        </div>
        {bank && <Notice tone="info"><b>{bank.name}</b><p>{bank.value}</p><Button kind="link" onClick={()=>setBank(null)}>閉じる</Button></Notice>}
        <Table head={["設定名", "契約先", "対象の店舗・支店", "適用", "最低振込額", "振込先（経理・管理者）"]} rows={d.profiles.map((pr) => [pr.name, entityName(pr.legal_entity_id), pr.hotelIds.map((id) => d.hotels.find((x) => x.id === id)?.name ?? id).join("、") || "—", `${pr.valid_from}〜${pr.valid_to ?? ""}`, `¥${pr.min_payout_jpy.toLocaleString()}`, <Button key="bank" kind="link" onClick={async()=>{setBank(null);try {const r=await api<{bank:{bank:string;branch:string;type:string;number:string;holder:string}|null}>("GET",`ops/bank/${pr.id}`);setBank({name:pr.name,value:r.bank?`${r.bank.bank} ${r.bank.branch} ${r.bank.type === "ordinary" ? "普通" : "当座"} ${r.bank.number} ${r.bank.holder}`:"未登録"});}catch(e){setErr(errorText(e));}}}>口座を確認</Button>])} empty="なし" compact />
      </Card>
    </>
  );
}
