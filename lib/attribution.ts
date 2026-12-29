import { safeGuideVisit, type GuideVisit } from "./guide-paths";
/** First and latest non-direct touch. Client hints, never proof of an ad charge. */
export const ATTRIBUTION_KEY = 'kh-attribution-v1';
export const ATTRIBUTION_TTL = 30 * 86400000;
const fields = ['utm_source','utm_medium','utm_campaign','utm_id','utm_content','utm_term','gclid','gbraid','wbraid','fbclid','campaign_id','adset_id','ad_id'] as const;
export type Touch = Partial<Record<typeof fields[number], string>> & { landing: string; referrer: string; at: number };
export type Attribution = { version: 1; guideVisit?: GuideVisit; first: Touch; last: Touch; golfJourney?: GolfStop[]; ga?: { clientId: string; sessionId?: string } };
export type GolfStop = "compare" | "bus" | "custom" | "group";
export function golfStop(pathname: string): GolfStop | undefined {
  const slug = pathname.match(/^\/(?:en|ja|es|fr|zh-tw|ko)\/(golf-tours|golf-bus|tokyo\/mt-fuji-golf-day|group-golf)\/?$/)?.[1];
  return slug === "golf-tours" ? "compare" : slug === "golf-bus" ? "bus" :
    slug === "tokyo/mt-fuji-golf-day" ? "custom" : slug === "group-golf" ? "group" : undefined;
}
// Bounded to the first stop and the most recent nine. No URLs or form values.
export function golfTrail(input: unknown, next?: GolfStop): GolfStop[] {
  const trail: GolfStop[] = [];
  const values = Array.isArray(input) ? input.slice(0,10) : [];
  if (next) values.push(next);
  for (const v of values) {
    if ((v === "bus" || v === "custom" || v === "compare" || v === "group") && v !== trail[trail.length-1]) trail.push(v);
  }
  if (trail.length > 10) trail.splice(1,trail.length-10);
  return trail;
}
const clean = (v: unknown, n = 200) => typeof v === 'string' ? v.replace(/[\r\n\x00-\x1f]/g, '').slice(0,n) : '';
function urlOnly(v: unknown, originOnly = false): string {
  try { const u = new URL(String(v)); return /^https?:$/.test(u.protocol) ? u.origin + (originOnly ? '' : u.pathname) : ''; } catch { return ''; }
}
export function sanitizeAttribution(v: unknown, now = Date.now()): Attribution | undefined {
  if (!v || typeof v !== 'object') return;
  const a = v as Attribution;
  if (a.version !== 1) return;
  function touch(t: Touch): Touch | undefined {
    if (!t || !Number.isFinite(t.at) || t.at > now + 60000 || now-t.at > ATTRIBUTION_TTL) return;
    const out: Touch = {at:t.at,landing:urlOnly(t.landing),referrer:urlOnly(t.referrer,true)};
    if (!out.landing) return;
    for (const key of fields) { const s=clean(t[key], /clid|braid/.test(key)?500:200); if(s) out[key]=s; }
    return out;
  }
  const guideVisit = safeGuideVisit(a.guideVisit);
  const golfJourney = golfTrail(a.golfJourney);
  const first=touch(a.first),last=touch(a.last);
  const clientId = typeof a.ga?.clientId === 'string' && /^\d{1,20}\.\d{1,20}$/.test(a.ga.clientId) ? a.ga.clientId : undefined;
  const sessionId = typeof a.ga?.sessionId === 'string' && /^\d{1,20}$/.test(a.ga.sessionId) ? a.ga.sessionId : undefined;
  return first && last && first.at <= last.at ? {version:1,first,last,...(guideVisit ? {guideVisit} : {}),...(golfJourney.length ? { golfJourney } : {}),...(clientId ? {ga:{clientId,...(sessionId ? {sessionId} : {})}} : {})} : undefined;
}
export function captureTouch(href: string, referrer: string, at = Date.now()): Touch {
  const u=new URL(href);const t:Touch={landing:urlOnly(href),referrer:urlOnly(referrer,true),at};
  if(t.referrer===u.origin || /(^|\.)stripe\.com$/.test(t.referrer ? new URL(t.referrer).hostname : ''))t.referrer='';
  for(const k of fields){const s=clean(u.searchParams.get(k),/clid|braid/.test(k)?500:200);if(s)t[k]=s;}
  return t;
}
export function channel(t: Touch): string {
  const s=(t.utm_source||'').toLowerCase(),m=(t.utm_medium||'').toLowerCase();
  if(t.gclid||t.gbraid||t.wbraid) return 'google / paid';
  if(/^(meta|facebook|fb|instagram|ig)([-_].*)?$/.test(s)) return /paid|cpc|cpm/.test(m)?'meta / paid_social':'meta / unspecified';
  if(s==='google')return 'google / '+(m||'unspecified');
  const hostname = t.referrer ? new URL(t.referrer).hostname : '';
  const isChatGptHost = (host: string) => /(?:^|\.)(?:chatgpt\.com|chat\.openai\.com)$/.test(host);
  if (isChatGptHost(s) || /^(chatgpt|openai|chatgpt_ads)$/.test(s) || (!s && isChatGptHost(hostname))) {
    if (/^(cpc|ppc|cpm|cpv|cpa|paid.*)$/.test(m)) return 'ChatGPT広告';
    return s === 'chatgpt_ads' ? 'ChatGPT（種別未確認）' : 'ChatGPT検索・参照';
  }
  if(s)return s+' / '+(m||'unspecified');
  if(t.fbclid)return 'meta / unspecified'; // fbclid alone also occurs on organic links.
  if(hostname)return hostname+' / referral';
  return 'unknown / direct';
}

export type StoredBookingAcquisition = { guideVisit?: GuideVisit; firstChannel: string; lastChannel: string; firstLanding: string; firstCampaign?: string; lastCampaign?: string; firstContent?: string; lastContent?: string; golfJourney?: GolfStop[] };

// Surface only campaign identifiers, never raw query strings, click IDs or user-entered text.
function campaignTag(value?: string) {
  return value && /^[a-zA-Z0-9_][a-zA-Z0-9_.-]{0,95}$/.test(value) ? value : undefined;
}
export function storedBookingAcquisition(raw: string | null | undefined): StoredBookingAcquisition | undefined {
  if (!raw) return;
  try {
    const stored = JSON.parse(raw) as Attribution | null;
    const attribution = sanitizeAttribution(stored, stored?.last?.at);
    if (!attribution) return;
    return {
      ...(attribution.guideVisit ? {guideVisit:attribution.guideVisit} : {}),
      firstChannel: channel(attribution.first),
      lastChannel: channel(attribution.last),
      ...(campaignTag(attribution.first.utm_campaign) ? { firstCampaign: campaignTag(attribution.first.utm_campaign) } : {}),
      ...(campaignTag(attribution.last.utm_campaign) ? { lastCampaign: campaignTag(attribution.last.utm_campaign) } : {}),
      ...(campaignTag(attribution.first.utm_content) ? { firstContent: campaignTag(attribution.first.utm_content) } : {}),
      ...(campaignTag(attribution.last.utm_content) ? { lastContent: campaignTag(attribution.last.utm_content) } : {}),
      firstLanding: new URL(attribution.first.landing).pathname,
      ...(attribution.golfJourney ? {golfJourney: attribution.golfJourney} : {}),
    };
  } catch {
    return;
  }
}
export function attributionNote(a?: Attribution): string {
  if(!a)return '流入情報: 未取得（同意なし・旧データ等。広告なしを意味しない）';
  return `流入情報（ブラウザ申告）: 初回=${channel(a.first)}; 最終非直接=${channel(a.last)}\n流入原本: ${JSON.stringify(a)}`;
}
