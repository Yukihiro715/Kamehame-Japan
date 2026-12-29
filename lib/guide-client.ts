import { acceptedExplicitly } from "./consent";
import { guideForProduct, guidePages, safeGuideVisit, type GuideVisit } from "./guide-paths";

// A same-tab, consented visit is counted only when the selected guide actually loads.
// No query strings, external referrers, forms or identifiers are stored in this trail.
const key = "kh-guide-v1";
const tabLifetime = 30*60*1000;
export function clearGuide() {
  try { sessionStorage.removeItem(key); } catch { /* Private browsing */ }
}
export function stageGuideClick(event: MouseEvent) {
  if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.defaultPrevented) return;
  if (!(event.target instanceof Element)) return;
  const link=event.target.closest<HTMLAnchorElement>("a[data-guide][data-spot]");
  if (!link || link.origin !== location.origin || link.target === "_blank" || !acceptedExplicitly()) return;
  const visit=safeGuideVisit({guide:link.dataset.guide,spot:link.dataset.spot,source:location.pathname});
  if (!visit || !link.pathname.endsWith("/"+guidePages[visit.guide]+"/")) return;
  try { sessionStorage.setItem(key,JSON.stringify({visit,at:Date.now(),pending:true})); } catch { /* Optional */ }
}
function saved() {
  try {
    if(!acceptedExplicitly()){clearGuide();return}
    const record=JSON.parse(sessionStorage.getItem(key)||"null");
    if(!record)return;
    const visit=safeGuideVisit(record.visit);
    const age=Date.now()-record.at;
    if (!visit || !Number.isFinite(age) || age<0 || age>(record.pending ? 60000 : tabLifetime)) {clearGuide();return}
    return {visit,pending:record.pending===true};
  } catch {return}
}
export function guideArrival(): GuideVisit | undefined {
  const record=saved();
  if (!record) return;
  const {visit,pending}=record;
  const target=location.pathname.endsWith("/"+guidePages[visit.guide]+"/");
  if (pending && target) {
    try {sessionStorage.setItem(key,JSON.stringify({visit,at:Date.now(),pending:false}));} catch {return}
    return visit;
  }
  const product=location.pathname.split("/").filter(Boolean).at(-1);
  const query=new URLSearchParams(location.search);
  if (pending || (!target && guideForProduct(product)!==visit.guide) ||
    ["utm_source","gclid","wbraid","gbraid","fbclid"].some(k=>query.has(k))) clearGuide();
}
export function guideForEnquiry(product?:string) {
  const record=saved();
  return record && !record.pending && guideForProduct(product)===record.visit.guide ? record.visit : undefined;
}
