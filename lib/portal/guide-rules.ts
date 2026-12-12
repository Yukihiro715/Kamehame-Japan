export const guideLanguages: Record<string, [string,string,string]> = {
  ja:["日本語","Japanese","Japonés"], en:["英語","English","Inglés"], ko:["韓国語","Korean","Coreano"],
  cmn:["中国語（普通話・標準中国語）","Mandarin Chinese","Chino mandarín"], yue:["広東語","Cantonese","Cantonés"],
  es:["スペイン語","Spanish","Español"], fr:["フランス語","French","Francés"], it:["イタリア語","Italian","Italiano"], de:["ドイツ語","German","Alemán"],
};
export const sourceLabels: Record<"none"|"kamehame"|"partner",[string,string,string]> = {
  none:["ガイド不要","No guide","Sin guía"], kamehame:["KAMEHAMEに手配を依頼する","Request a KAMEHAME guide","Solicitar un guía a KAMEHAME"],
  partner:["自社でガイドを手配する","Arrange our own guide","Organizamos nuestro guía"],
};
export type GuideSource = keyof typeof sourceLabels;
export interface GuideRules { languages:string[]; required:boolean; sources:Exclude<GuideSource,"none">[]; fee:"included"|"quote"|"fixed"; feeJpy?:number; languageNote?:string }
export const initialRules:GuideRules = {languages:[],required:false,sources:["kamehame","partner"],fee:"quote"};
export interface GuideChoice {language:string; interpreter:boolean; interpreterLanguage:string; source:GuideSource|""}
export function validRules(r: GuideRules) {
  return r && Array.isArray(r.languages) && new Set(r.languages).size===r.languages.length && r.languages.every(l=>typeof l==="string" && Object.hasOwn(guideLanguages,l)) &&
    typeof r.required==="boolean" && Array.isArray(r.sources) && r.sources.length>0 &&
    new Set(r.sources).size===r.sources.length && r.sources.every(s=>s==="kamehame" || s==="partner") && (r.languageNote===undefined || (typeof r.languageNote==="string" && r.languageNote.length<=500)) &&
    (r.fee==="quote" || r.fee==="included" || (r.fee==="fixed" && Number.isSafeInteger(r.feeJpy) && Number(r.feeJpy)>0));
}
export function offeredLanguages(r: GuideRules) {
  return r.languages.length===1 && r.languages[0]==="ja" ? [] : r.languages;
}
export function validChoice(r:GuideRules,c:GuideChoice) {
  if (!c || typeof c.interpreter!=="boolean" || (c.language!=="" && !offeredLanguages(r).includes(c.language))) return false;
  if (c.interpreter && (c.language!=="" || typeof c.interpreterLanguage!=="string" || c.interpreterLanguage==="ja" || !Object.hasOwn(guideLanguages,c.interpreterLanguage))) return false;
  if (!c.interpreter && c.interpreterLanguage!=="") return false;
  return c.source==="none" ? !r.required && !c.interpreter : c.source!=="" && r.sources.includes(c.source);
}
