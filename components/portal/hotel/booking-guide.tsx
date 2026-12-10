"use client";
import { guideLanguages, offeredLanguages, sourceLabels, type GuideChoice, type GuideRules, type GuideSource } from "@/lib/portal/guide-rules";
import { tx } from "../i18n";
import { Field } from "../ui";

export function startingChoice(r:GuideRules):GuideChoice {
  return {language:"",interpreter:false,interpreterLanguage:"",source:r.required ? (r.sources.length===1 ? r.sources[0] : "") : "none"};
}
export function BookingGuide({rules,choice,onChange}:{rules:GuideRules;choice:GuideChoice;onChange:(c:GuideChoice)=>void}) {
  const needsGuide = rules.required || choice.interpreter;
  const fee = rules.fee==="fixed" ? "¥"+rules.feeJpy?.toLocaleString("en-US")+tx("／組"," per group"," por grupo") : rules.fee==="included" ? tx("基本料金に含む","Included in base price","Incluido en el precio base") : tx("別途お見積もり","Quoted separately","Presupuesto aparte");
  const sourceLabel = (s:GuideSource) => tx(...sourceLabels[s]) + (s==="kamehame" ? "（"+fee+"）" : "");
  function selectLanguage(value:string) {
    const interpreter = value==="interpreter";
    let source = choice.source;
    if (interpreter && (source==="none" || !source)) source = rules.sources.length===1 ? rules.sources[0] : "";
    if (!interpreter && !rules.required && !source) source = "none";
    onChange({language:interpreter ? "" : value,interpreter,interpreterLanguage:interpreter ? choice.interpreterLanguage : "",source});
  }
  return <div className="pt-form pt-form-full">
    <Field label={tx("① お客様の希望言語（任意）","① Preferred language (optional)","① Idioma preferido (opcional)")}>
      <select value={choice.interpreter ? "interpreter" : choice.language} onChange={e=>selectLanguage(e.target.value)}>
        <option value="">{tx("未選択","No preference","Sin preferencia")}</option>
        {offeredLanguages(rules).map(l=><option key={l} value={l}>{tx(...guideLanguages[l])}</option>)}
        <option value="interpreter">{tx("通訳ガイド希望","Request an interpreter guide","Solicitar guía intérprete")}</option>
      </select>
      {rules.languageNote && <small>{rules.languageNote}</small>}
      {!rules.languages.length ? <small>{tx("※体験先の対応言語は、空き確認時にご案内します","Venue languages will be confirmed with availability.","Confirmaremos los idiomas al comprobar la disponibilidad.")}</small> : !offeredLanguages(rules).length && <small>{tx("※体験先でのご案内は日本語のみです","The venue provides guidance in Japanese only.","El lugar solo ofrece atención en japonés.")}</small>}
    </Field>
    {choice.interpreter && <Field label={tx("通訳を希望する言語（必須）","Interpreter language (required)","Idioma de interpretación (obligatorio)")}>
      <select required value={choice.interpreterLanguage} onChange={e=>onChange({...choice,interpreterLanguage:e.target.value})}><option value="">—</option>
        {Object.entries(guideLanguages).filter(([k])=>k!=="ja").map(([k,v])=><option key={k} value={k}>{tx(...v)}</option>)}
      </select><small>{tx("有料手配の確定はありません。手配元は②で指定してください。","Select a provider below. This request does not confirm a paid booking.","Elija el proveedor abajo. Esta solicitud no confirma un servicio de pago.")}</small></Field>}
    <div className="pt-form-full"><Field label={tx("② ガイドの手配","② Guide arrangements","② Organización del guía")}>
      {rules.required && <small>{tx("※ガイド必須","A guide is required","Se requiere guía")}</small>}
      {needsGuide && rules.sources.length===1 ? <strong>{sourceLabel(rules.sources[0])}</strong> :
      <select required value={choice.source} onChange={e=>onChange({...choice,source:e.target.value as GuideSource})}>
        {needsGuide ? <option value="">{tx("手配元を選択","Select provider","Seleccione el proveedor")}</option> : <option value="none">{sourceLabel("none")}</option>}
        {rules.sources.map(s=><option key={s} value={s}>{sourceLabel(s)}</option>)}
      </select>}
    </Field></div>
  </div>;
}
