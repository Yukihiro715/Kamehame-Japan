type BusinessEvent =
  | 'business_brochure_open' | 'business_consult_click'
  | 'business_brochure_start' | 'business_consult_start'
  | 'business_brochure_success' | 'business_consult_success'
  | 'business_brochure_error' | 'business_consult_error'
  | 'business_timerex_click' | 'business_overview_zoom' | 'business_flow_zoom'

// Use the Google tag already initialized by GTM. Never pass form fields or receipt IDs.
export function measureBusiness(event: BusinessEvent) {
  if (typeof window === 'undefined' || window.location.hostname !== 'kamehame-japan.com') return
  const w = window as Window & {
    gtag?: (action: 'event', name: string, params: {send_to: string}) => void
    clarity?: (action: 'event', name: string) => void
  }
  try { w.gtag?.('event', event, {send_to: 'G-5PQXBXVZWE'}) } catch {}
  try { w.clarity?.('event', event) } catch {}
}
