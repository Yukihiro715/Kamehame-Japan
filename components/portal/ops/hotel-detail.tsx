"use client";

import { CommissionPlan } from "./commission-plan";
import { usePortal } from "../shell";
import { useCallback, useEffect, useState } from "react";
import { api, errorText, jst, yen } from "../client";
import { Badge, Button, Card, Field, Loading, Notice, ReasonAction, Table } from "../ui";
import { ENTITY_KIND_JA, TAX_REGISTRATION_JA, FEATURE_JA, FEATURE_KEYS, PARTNER_TYPE_JA, SITE_KIND_JA, type Features } from "@/lib/portal/partner";

interface Detail {
  reservations: { total: number; pending: number; confirmed: number; completed: number; cancelled: number; noShow: number } | null;
  annualGross:number; wholesale:{paid:number;cancelled:number;refunds:number;knownFees:number;unknownFees:number};
  hotel: { id: string; public_id: string; name: string; status: string; brochure_url: string | null; notes: string | null; created_at: string; site_kind: string; features: Features };
  entity: { id: string; name: string; registration_status: string; registration_number: string | null; address: string | null; partner_type: string; entity_kind: string; contact_email: string | null; login_email: string | null; representative_name: string | null } | null;
  members: { membership_id: string; user_id: string; email: string; name: string | null; role: string; user_status: string; last_login_at: string | null; password_set: number }[];
  links: { id: string; token: string; experience_slug: string | null; medium: string; kind: string; label: string | null; status: string; created_at: string; url: string; accesses: number }[];
  profiles: { id: string; name: string; valid_from: string; valid_to: string | null }[];
}
const ROLE: Record<string, string> = { hotel_viewer: "閲覧担当者", hotel_billing: "請求担当者", partner_agent: "メンバー", partner_manager: "管理者" };
const MEDIUM: Record<string, string> = { brochure: "パンフレット", room_tv: "客室TV", front: "フロント", web: "Web", other: "共通（パートナー自身が発行）" };
const STATUS: Record<string, [string, "ok" | "warn" | "bad"]> = { active: ["提携中", "ok"], suspended: ["一時停止", "warn"], terminated: ["提携終了", "bad"] };

export function OpsHotelDetail({ id }: { id: string }) {
  const { me } = usePortal();
  const canIssue = me.roles?.includes("ops_admin");
  const [d, setD] = useState<Detail | null>(null), [err, setErr] = useState<string | null>(null), [msg, setMsg] = useState<string | null>(null);
  const [inv, setInv] = useState({ email: "", name: "", role: "partner_manager" });
  const [inviting, setInviting] = useState(false);
  const [inviteOutcome, setInviteOutcome] = useState<string | null>(null);
  const [lk, setLk] = useState({ medium: "brochure", kind: "qr", experience: "", label: "" });
  const [edit, setEdit] = useState({ brochureUrl: "", notes: "", siteKind: "hotel", features: { refer: true, cases: false, settlement: true, members: false } as Features });
  const [experiences, setExperiences] = useState<{ slug: string; title: string }[]>([]);
  const load = useCallback(() => api<Detail>("GET", `ops/hotels/${id}`).then((x) => { setD(x); if (!x.members.length && x.entity?.login_email) setInv({ email: x.entity.login_email, name: x.entity.representative_name ?? "", role: "partner_manager" }); setEdit({ brochureUrl: x.hotel.brochure_url ?? "", notes: x.hotel.notes ?? "", siteKind: x.hotel.site_kind, features: x.hotel.features }); }).catch((e) => setErr(errorText(e))), [id]);
  useEffect(() => { void load(); api<{ experiences: { slug: string; title: string }[] }>("GET", "ops/policies").then((x) => setExperiences(x.experiences)).catch(() => {}); }, [load]);
  useEffect(() => { const section = window.location.hash.slice(1); if (d && ["partner-settings", "partner-accounts"].includes(section)) document.getElementById(section)?.scrollIntoView(); }, [d?.hotel.id]);
  const run = async (fn: () => Promise<unknown>, ok: string) => { setErr(null); setMsg(null); try { await fn(); setMsg(ok); await load(); } catch (e) { setErr(errorText(e)); throw e; } };
  if (!d) return err ? <Notice tone="bad">{err}</Notice> : <Loading />;
  const st = STATUS[d.hotel.status] ?? [d.hotel.status, "neutral" as const];
  const stats = d.reservations;
  const inviteRole = !d.hotel.features.cases && ["partner_manager", "partner_agent"].includes(inv.role) ? "hotel_viewer" : inv.role;
  return (
    <>
      {err && <Notice tone="bad">{err}</Notice>}
      {msg && <Notice tone="ok">{msg}</Notice>}
      <header><h1>{d.hotel.name}</h1><p className="pt-muted">パートナー詳細 · {d.hotel.public_id}</p></header>
      <section id="partner-accounts"><Card title="担当者アカウント">
        <Table head={["ログインID（メールアドレス）", "氏名", "権限", "利用状況", "最終ログイン", ""]} rows={d.members.map((m) => [m.email, m.name ?? "—", ROLE[m.role] ?? m.role, m.user_status === "disabled" ? "無効" : m.password_set ? "設定済み" : "初回設定待ち", jst(m.last_login_at), canIssue ? <Button key="r" kind="danger" small onClick={() => { if (confirm(`${m.email} の権限を取り消しますか？`)) void run(() => api("POST", `ops/members/${m.membership_id}/revoke`, {}), "権限を取り消しました。"); }}>取り消す</Button> : null])} empty="担当者はまだいません。" compact />
        {canIssue && <form className="pt-form ops-settings-form" onSubmit={async (event) => {
          event.preventDefault();
          if (inviting || d.hotel.status !== "active") return;
          setInviting(true);
          setInviteOutcome(null);
          setErr(null);
          setMsg(null);
          try {
            const r = await api<{ mail: string }>("POST", `ops/hotels/${id}/members`, { ...inv, role: inviteRole });
            setInviteOutcome(r.mail);
            setInv((previous) => ({ ...previous, email: "", name: "" }));
            await load();
          } catch (e) { setErr(errorText(e)); }
          finally { setInviting(false); }
        }}>
          <h3 className="pt-form-full">担当者を招待</h3>
          <Field label="招待先メールアドレス（ログインID）"><input required type="email" maxLength={254} value={inv.email} onChange={(e) => setInv({ ...inv, email: e.target.value })} /></Field>
          <Field label="氏名（任意）"><input maxLength={120} value={inv.name} onChange={(e) => setInv({ ...inv, name: e.target.value })} /></Field>
          <Field label="役割" hint={d.hotel.features.cases ? undefined : "管理者やメンバーを招待するには、「契約情報・利用設定」で「予約取り次ぎ」を有効にしてください。"}>
            <select value={inviteRole} onChange={(e) => setInv({ ...inv, role: e.target.value })}>
              <option value="partner_manager" disabled={!d.hotel.features.cases}>管理者</option>
              <option value="partner_agent" disabled={!d.hotel.features.cases}>メンバー</option>
              <option value="hotel_viewer">閲覧担当者</option>
              <option value="hotel_billing">請求担当者</option>
            </select>
          </Field>
          {inviteRole === "partner_manager" && <p className="pt-muted">管理者は、この店舗・支店の担当者を招待できます。</p>}
          <div className="pt-row"><Button type="submit" disabled={inviting || d.hotel.status !== "active"}>招待メールを送る</Button></div>
        </form>}
        {inviteOutcome === "sent" && <Notice tone="ok">アカウントを発行し、招待メールを送信しました。</Notice>}
        {inviteOutcome && inviteOutcome !== "sent" && <Notice tone="warn">アカウントは発行済みです。招待メールを送信できなかったため、アドレスを確認して再度お試しください。</Notice>}
      </Card></section>

      <section id="partner-settings"><Card title="契約情報・利用設定">
        <dl className="pt-kv">
          <dt>状態</dt><dd><Badge tone={st[1]}>{st[0]}</Badge></dd>
          <dt>種別</dt><dd>{SITE_KIND_JA[d.hotel.site_kind as keyof typeof SITE_KIND_JA] ?? d.hotel.site_kind} · 契約先は{PARTNER_TYPE_JA[d.entity?.partner_type as keyof typeof PARTNER_TYPE_JA] ?? "—"}（{ENTITY_KIND_JA[d.entity?.entity_kind as keyof typeof ENTITY_KIND_JA] ?? "—"}）</dd>
          <dt>契約先</dt><dd>{d.entity?.name ?? "—"} · インボイス登録：{TAX_REGISTRATION_JA[d.entity?.registration_status ?? ""] ?? "未確認"} {d.entity?.registration_number ? `· ${d.entity.registration_number}` : ""}{d.entity?.contact_email ? ` · ${d.entity.contact_email}` : ""}</dd>
          <dt>使える機能</dt><dd>{FEATURE_KEYS.filter((k) => d.hotel.features[k]).map((k) => FEATURE_JA[k]).join("・") || "なし"}</dd>
          <dt>精算設定</dt><dd>{d.profiles.map((p) => `${p.name}（${p.valid_from}〜${p.valid_to ?? ""}）`).join(" / ") || <span className="pt-muted">未設定</span>}</dd>
          <dt>登録日</dt><dd>{jst(d.hotel.created_at, false)}</dd>
        </dl>
        <div className="pt-row">
          {d.hotel.status !== "active" && <ReasonAction label="提携中に戻す" onConfirm={(reason) => run(() => api("POST", `ops/hotels/${id}`, { status: "active", reason }), "状態を更新しました。")} />}
          {d.hotel.status === "active" && <ReasonAction label="一時停止" onConfirm={(reason) => run(() => api("POST", `ops/hotels/${id}`, { status: "suspended", reason }), "状態を更新しました。")} />}
          {d.hotel.status !== "terminated" && <ReasonAction label="提携終了" kind="danger" onConfirm={(reason) => run(() => api("POST", `ops/hotels/${id}`, { status: "terminated", reason }), "提携を終了しました。既存予約の条件と未払額は維持されます。")} />}
        </div>
        <p className="pt-small pt-muted">提携終了後、この店舗・支店のQR・リンクは通常の体験一覧へ案内し、新しい紹介料は発生しません。過去の予約の紹介料と未払額は残ります。</p>
        <div className="pt-form">
          <Field label="店舗・支店の種類"><select value={edit.siteKind} onChange={(e) => setEdit({ ...edit, siteKind: e.target.value })}>{Object.entries(SITE_KIND_JA).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
          <div className="pt-field"><span className="pt-field-l">利用する機能</span><div className="pt-row">{FEATURE_KEYS.map((k) => <label key={k} className="pt-chip" style={{ cursor: "pointer" }}><input type="checkbox" checked={edit.features[k]} onChange={(e) => setEdit({ ...edit, features: { ...edit.features, [k]: e.target.checked } })} /> {FEATURE_JA[k]}</label>)}</div></div>
          <Field label="パンフレットURL（https://）"><input value={edit.brochureUrl} onChange={(e) => setEdit({ ...edit, brochureUrl: e.target.value })} /></Field>
          <Field label="運営メモ（パートナーには表示されません）"><input value={edit.notes} onChange={(e) => setEdit({ ...edit, notes: e.target.value })} /></Field>
          <div className="pt-row"><Button kind="secondary" onClick={() => run(() => api("POST", `ops/hotels/${id}`, edit), "保存しました。")}>保存</Button></div>
        </div>
      </Card></section>

      {stats && <Card title="予約実績（累計）" actions={<a className="pt-btn pt-btn-secondary pt-btn-small" href={`/ops/reservations/?hotel=${encodeURIComponent(id)}`}>予約一覧を見る</a>}>
        <dl className="pt-kv"><dt>全件</dt><dd>{stats.total} 件</dd><dt>仮予約・手配中</dt><dd>{stats.pending} 件</dd><dt>予約確定</dt><dd>{stats.confirmed} 件</dd>
          <dt>実施済み</dt><dd>{stats.completed} 件</dd><dt>キャンセル・未実施</dt><dd>{stats.cancelled + stats.noShow} 件</dd></dl>
      </Card>}
      <CommissionPlan annualGross={d.annualGross}/>
      {d.entity?.partner_type==="agency" && <Card title="卸販売の決済後キャンセル"><p>累計決済 {d.wholesale.paid} 件のうち、キャンセル {d.wholesale.cancelled} 件（{d.wholesale.paid?Math.round(d.wholesale.cancelled/d.wholesale.paid*100):0}%）</p><p>返金累計 {yen(d.wholesale.refunds)} · キャンセル案件の台帳登録済み決済手数料 {yen(d.wholesale.knownFees)}（手数料未確認 {d.wholesale.unknownFees} 件）</p></Card>}
      <Card title="QRコード・紹介リンク">
        <Table head={["ラベル", "媒体", "対象", "種類", "状態", "アクセス", "URL", "QR", ""]} rows={d.links.map((l) => [l.label ?? "—", MEDIUM[l.medium] ?? l.medium, l.experience_slug ?? "全体験一覧", l.kind === "qr" ? "QR" : "リンク", <Badge key="s" tone={l.status === "active" ? "ok" : "warn"}>{l.status}</Badge>, l.accesses, <a key="u" href={l.url} target="_blank" rel="noreferrer">{l.url}</a>, l.kind === "qr" ? <span key="q" className="pt-row"><a href={`/api/portal/ops/qr?link=${l.id}&format=svg&download=1`} download>SVG</a><a href={`/api/portal/ops/qr?link=${l.id}&format=png`} download>PNG</a></span> : "—",
          <span key="x" className="pt-row">{l.status === "active" ? <Button kind="secondary" small onClick={() => run(() => api("POST", `ops/links/${l.id}`, { status: "paused" }), "停止しました。")}>停止</Button> : <Button kind="secondary" small onClick={() => run(() => api("POST", `ops/links/${l.id}`, { status: "active" }), "再開しました。")}>再開</Button>}{l.status !== "retired" && <Button kind="danger" small onClick={() => { if (confirm("このリンクを廃止しますか？印刷物のQRは通常ページへ案内されます。")) void run(() => api("POST", `ops/links/${l.id}`, { status: "retired" }), "廃止しました。"); }}>廃止</Button>}</span>])} empty="リンクはまだありません。" compact />
        <div className="pt-form">
          <Field label="媒体"><select value={lk.medium} onChange={(e) => setLk({ ...lk, medium: e.target.value })}><option value="brochure">パンフレット</option><option value="room_tv">客室TV</option><option value="front">フロント</option><option value="web">Web</option><option value="other">その他</option></select></Field>
          <Field label="種類"><select value={lk.kind} onChange={(e) => setLk({ ...lk, kind: e.target.value })}><option value="qr">QR</option><option value="url">リンク</option></select></Field>
          <Field label="対象"><select value={lk.experience} onChange={(e) => setLk({ ...lk, experience: e.target.value })}><option value="">全体験一覧</option>{experiences.map((x) => <option key={x.slug} value={x.slug}>{x.title}</option>)}</select></Field>
          <Field label="ラベル"><input value={lk.label} onChange={(e) => setLk({ ...lk, label: e.target.value })} placeholder="例: 2026冬パンフレット" /></Field>
          <div className="pt-row"><Button onClick={() => run(() => api("POST", `ops/hotels/${id}/links`, lk), "リンクを発行しました。")}>発行</Button></div>
        </div>
      </Card>
    </>
  );
}
