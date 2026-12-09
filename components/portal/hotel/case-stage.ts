import { label, t, tx } from "../i18n";

export function partnerStage(status: string, authorized = false) {
  if (["received", "checking", "provisional"].includes(status)) return "availability";
  if (["proposed", "awaiting_customer", "awaiting_payment"].includes(status) && !authorized) return "terms";
  if ((authorized && ["proposed","awaiting_customer","awaiting_payment"].includes(status)) || status === "paid" || status === "arranging") return "arrangement";
  return status === "completed" ? "performed" : status;
}

export function stageLabel(stage: string) {
  if (stage === "availability") return tx("受付・空き確認", "Availability check", "Comprobación de disponibilidad");
  if (stage === "terms") return tx("条件確認", "Review terms", "Revisión de condiciones");
  if (stage === "arrangement") return tx("手配確定待ち", "Awaiting booking confirmation", "Pendiente de confirmación");
  return label(t().status.kase, stage);
}
