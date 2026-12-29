import { acceptedExplicitly } from "./consent";

type GolfStep = "date_selected" | "form_started" | "form_error" | "request_received";
type GolfProduct = "mt-fuji-golf-day" | "golf-bus" | "group-golf";
type GoogleTag = (command: "event", name: string, params: Record<string, string>) => void;

// GA4 diagnostics only. GTM owns generate_lead and the Ads/Meta conversions.
// Only the successful request gets a join key. Never pass the form or contact details.
export function golfStep(product: GolfProduct, step: GolfStep, requestId?: string) {
  if (typeof window === "undefined") return;
  try {
    const { gtag } = window as Window & { gtag?: GoogleTag };
    if (!gtag || !acceptedExplicitly()) return;
    const params: Record<string, string> = { send_to: "G-5PQXBXVZWE", experience: product };
    if (step === "request_received") {
      if (!requestId || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(requestId)) return;
      params.enquiry_id = requestId;
    }
    gtag("event", `golf_${step}`, params);
  } catch {
    // A blocked analytics tag must never interrupt an enquiry.
  }
}
