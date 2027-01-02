import { acceptedExplicitly } from "./consent";

type GolfFailure = "invalid_email" | "invalid_name" | "invalid_date" | "invalid_phone" | "invalid_level" | "invalid_clubs" | "invalid_other" | "submit_rejected" | "submit_unavailable" | "submit_interrupted";
type GolfStep = GolfFailure | "date_selected" | "form_started" | "form_error" | "request_received";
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

/** Keep the aggregate event for historical comparisons. GA4 also reports the
 * fixed reason as an event name, without collecting field values or API text. */
export function golfFailure(product: GolfProduct, reason: GolfFailure) {
  golfStep(product, "form_error");
  golfStep(product, reason);
}

export function golfInvalid(product: GolfProduct, form: HTMLFormElement, target: EventTarget) {
  // One native submit attempt can dispatch an invalid event for every missing field.
  const first = form.querySelector<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("input:invalid, select:invalid, textarea:invalid");
  if (!first || first !== target) return;
  form.dataset.showInvalid = "true";
  const name = first.name;
  if (first.type === "email") golfFailure(product, "invalid_email");
  else if (first.type === "tel") golfFailure(product, "invalid_phone");
  else if (name === "date") golfFailure(product, "invalid_date");
  else if (name === "level") golfFailure(product, "invalid_level");
  else if (name === "name") golfFailure(product, "invalid_name");
  else if (name.startsWith("rental-")) golfFailure(product, "invalid_clubs");
  else golfFailure(product, "invalid_other");
}
