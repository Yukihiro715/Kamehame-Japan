"use client";
import { tx } from "../i18n";

import { useCallback, useEffect, useState } from "react";
import { api, errorText, yen } from "../client";
import { helpText, TermLabel, type HelpTerm } from "../help";
import { usePortal } from "../shell";
import { Badge, Button, Card, Field, Loading, Notice, Stat, Table } from "../ui";
import { periodLabel } from "../statement-sheet";
interface Quarter {period:string;status:"paid"|"scheduled"|"accruing"|"carried"|"disputed";gross:number;transfer:number|null;carried:number;payDate:string|null;paidAt:string|null;statementId:string|null}
interface Data { quarters:Quarter[]; profile:{id:string;name:string;bank_details_masked:string|null;payee_name?:string|null;min_payout_jpy:number}|null;billing:boolean }
const EMPTY_BANK = {bank:"",branch:"",type:"ordinary",number:"",holder:""};
export function HotelSettlement() {
  const { hotel, me, lang } = usePortal(), en = lang !== "ja";
  const [data,setData] = useState<Data|null>(null), [err,setErr] = useState<string|null>(null), [msg,setMsg] = useState<string|null>(null);
  const [edit,setEdit] = useState(false), [busy,setBusy] = useState(false), [bank,setBank] = useState(EMPTY_BANK);
  const load = useCallback(() => hotel ? api<Data>("GET",`hotel/settlement?hotel=${hotel.id}`).then(d=>{setData(d);setErr(null);}).catch(e=>setErr(errorText(e))) : Promise.resolve(),[hotel]);
  useEffect(() => { void load(); },[load]);
  useEffect(() => {
    if (!data || window.location.hash !== "#payout-bank") return;
    document.getElementById("payout-bank")?.scrollIntoView();
  }, [data]);
  const save = async () => {
    if (!data?.profile || busy) return;
    setBusy(true);setErr(null);setMsg(null);
    try { await api("POST","hotel/bank",{profileId:data.profile.id,...bank}); setBank(EMPTY_BANK);setEdit(false);await load();setMsg(tx("支払い先を更新しました。", "Payment destination saved.", "Destino de pago guardado.")); }
    catch(e) { setErr(errorText(e)); } finally {setBusy(false);}
  };
  if (!data) return err ? <Notice tone="bad">{err}</Notice> : <Loading/>;
  const statuses = {paid:tx("支払い済み", "Paid", "Pagado"),scheduled:tx("支払い予定", "Scheduled", "Programado"),accruing:tx("集計中（概算）", "Accruing (estimate)", "Acumulando (estimación)"),carried:tx("次期へ繰越", "Carried forward", "Trasladado"),disputed:tx("確認中", "Under review", "En revisión")};
  const paid = data.quarters.filter(r=>r.status==="paid").reduce((n,r)=>n+(r.transfer??0),0), scheduled = data.quarters.filter(r=>r.status==="scheduled").reduce((n,r)=>n+(r.transfer??0),0);
  return <>
    {err && <Notice tone="bad">{err}</Notice>}{msg && <Notice tone="ok">{msg}</Notice>}
    <Card title={tx("コミッションのお支払い", "Commission payments", "Pagos de comisiones")}>
      <div className="pt-grid"><Stat label={tx("支払い済み合計（振込額）", "Total transferred", "Total transferido")} value={yen(paid)} help={<p>{helpText("paidTotal",en)}</p>} note={tx("全四半期の合計・振込手数料控除後", "All quarters · after transfer fees", "Todos los trimestres · tras comisiones bancarias")}/><Stat label={tx("支払い予定合計（確定分）", "Scheduled transfers", "Transferencias programadas")} value={yen(scheduled)} help={<p>{helpText("scheduled",en)}</p>} note={tx("発行済み精算書の振込予定額", "Issued statements only", "Solo avisos emitidos")}/></div>
      <p className="pt-note-box">{tx("1〜3月・4〜6月・7〜9月・10〜12月ごとに精算し、翌月末に振り込みます。「集計中」は実施確認済みで精算書の発行前のコミッションです。振込額は未確定で、最低振込額に満たない場合は次期へ繰り越します。", "Payments are grouped by calendar quarter and scheduled for the following month-end. Accruing rows show completed experiences not yet on an issued statement; the transfer amount is not final. Below the minimum, the balance carries forward.", "Los pagos se agrupan por trimestre natural y se programan para el final del mes siguiente. Las filas en acumulación muestran experiencias completadas que aún no figuran en un aviso emitido; el importe de la transferencia no es definitivo. Por debajo del mínimo, el saldo se traslada.")} {tx("最低振込額：", "Minimum transfer: ", "Transferencia mínima: ")}{yen(data.profile?.min_payout_jpy??3000)}</p>
    </Card>
    <Card title={tx("四半期別のお支払い予定・履歴", "Quarterly payment history & schedule", "Historial y calendario de pagos trimestrales")}>
      <Table head={(en?["Quarter","Status","Commission incl. tax","Transfer","Carry forward","Scheduled date","Paid date","Statement"]:["対象四半期","状態","コミッション（税込）","振込額","次期繰越","支払い予定日","支払い日","明細"]).map((name,i)=>{const term:HelpTerm|undefined=(["quarter","settlementStatus",undefined,"transfer","carry"] as (HelpTerm|undefined)[])[i];return term?<TermLabel key={i} label={name} term={term} en={en}/>:name;})} rows={data.quarters.map(r=>[periodLabel(r.period),<Badge key="s" tone={r.status==="paid"?"ok":r.status==="disputed"?"bad":"warn"}>{statuses[r.status]}</Badge>,yen(r.gross),r.transfer===null?(tx("未確定", "Not final", "No definitivo")):yen(r.transfer),yen(r.carried),r.payDate??"—",r.paidAt??"—",r.statementId?<a key="link" href={`/partner/settlement/${r.statementId}/`}>{tx("精算書", "View", "Ver")}</a>:me.demo?(tx("サンプル", "Sample", "Muestra")):"—"])} empty={tx("コミッションのお支払い実績はまだありません。", "No commission payments yet.", "Aún no hay pagos de comisiones.")} compact/>
      <p className="pt-small pt-muted">{tx("集計中の行はこの拠点の実績です。精算書は同じ支払い先の複数拠点をまとめる場合があります。振込額は前期繰越・振込手数料を反映した金額です。予定日を過ぎた集計中の金額は精算処理後に確定します。", "Accruals cover this site; issued statements may combine sites sharing the same payment destination. Transfer amounts include carry-over and deduct bank fees. A past estimated date is subject to settlement processing.", "Las acumulaciones corresponden a este sitio; los avisos emitidos pueden combinar sitios que comparten el mismo destino de pago. Los importes transferidos incluyen el saldo trasladado y descuentan las comisiones bancarias. Una fecha estimada pasada está sujeta al proceso de liquidación.")}</p>
    </Card>
    <div id="payout-bank"><Card title={tx("精算・支払い先", "Payment destination", "Destino de pago")}>
      {data.profile?<><dl className="pt-kv"><dt>{tx("精算設定", "Payment group", "Grupo de pago")}</dt><dd>{data.profile.name}</dd><dt>{tx("振込先口座", "Bank account", "Cuenta bancaria")}</dt><dd>{data.profile.bank_details_masked??(tx("未登録", "Not registered", "No registrada"))}</dd><dt>{tx("口座名義", "Account holder", "Titular de la cuenta")}</dt><dd>{data.profile.payee_name??"—"}</dd></dl>
      {(data.billing||me.demo)&&!edit&&<Button kind="secondary" onClick={()=>{setEdit(true);setMsg(null);}}>{data.profile.bank_details_masked ? tx("支払い先を変更","Edit payment destination","Editar el destino") : tx("振込先口座を登録","Register bank account","Registrar cuenta bancaria")}</Button>}
      {edit&&<form onSubmit={e=>{e.preventDefault();void save();}}><p className="pt-note-box">{tx("変更後の口座情報を入力してください。登録済み口座番号の全桁は表示しません。同じ精算設定を使う全拠点の支払い先が変更されます。", "Enter the complete replacement account. Existing account numbers are masked for privacy. This updates the shared payment destination for the whole payment group.", "Introduzca la cuenta de sustitución completa. Los números de cuenta existentes se ocultan por privacidad. Esto actualiza el destino de pago compartido de todo el grupo de pago.")}</p>
        {me.demo&&<Notice tone="info">{tx("入力画面のサンプルです。デモでは保存できません。", "Sample form. Changes cannot be saved in the demo.", "Formulario de muestra. Los cambios no se guardan en la demo.")}</Notice>}
        <div className="pt-form">{([["bank",tx("銀行名", "Bank", "Banco")],["branch",tx("支店名", "Branch", "Sucursal")],["holder",tx("口座名義（カナ）", "Account holder", "Titular de la cuenta")]] as const).map(([key,label])=><Field key={key} label={label}><input required maxLength={key==="holder"?120:100} value={bank[key]} onChange={e=>setBank({...bank,[key]:e.target.value})}/></Field>)}
        <Field label={tx("口座種別", "Account type", "Tipo de cuenta")}><select value={bank.type} onChange={e=>setBank({...bank,type:e.target.value})}><option value="ordinary">{tx("普通", "Ordinary", "Ordinaria")}</option><option value="current">{tx("当座", "Current", "Corriente")}</option></select></Field>
        <Field label={tx("口座番号（7桁）", "Account number (7 digits)", "Número de cuenta (7 dígitos)")}><input inputMode="numeric" autoComplete="off" required pattern="[0-9]{7}" maxLength={7} value={bank.number} onChange={e=>setBank({...bank,number:e.target.value})}/></Field></div>
        <div className="pt-row"><Button type="submit" disabled={busy||me.demo}>{tx("変更を保存", "Save changes", "Guardar cambios")}</Button><Button kind="link" onClick={()=>{setEdit(false);setBank(EMPTY_BANK);}}>{tx("キャンセル", "Cancel", "Cancelar")}</Button></div></form>}
      {!data.billing&&!me.demo&&<p className="pt-small pt-muted">{tx("支払い先は、この精算設定に含まれる全拠点の請求担当者が変更できます。", "Only billing contacts for all sites in this payment group can edit the account.", "Solo los contactos de facturación de todos los sitios de este grupo de pago pueden editar la cuenta.")}</p>}</>:<p>{tx("支払い先の精算設定が未作成です。運営に作成をご依頼ください。", "Contact the operator to create a payment group.", "Contacte con el operador para crear un grupo de pago.")}</p>}
    </Card></div>
  </>;
}
