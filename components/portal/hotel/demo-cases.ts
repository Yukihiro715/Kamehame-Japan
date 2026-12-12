export interface LocalDemoCase {
  id: string;
  publicRef: string;
  experienceSlug: string;
  experienceTitle: string;
  experienceTitleEn: string;
  customerName: string;
  preferredDate: string;
  guests: string;
  timePref: string;
  updatedAt: string;
  /** Everything else the partner typed, kept so the demo detail shows the full registration. */
  altDates?: string;
  lang?: string;
  guide?: import("@/lib/portal/guide-rules").GuideChoice;
  requirements?: string;
  customerEmail?: string;
  customerCountry?: string;
  partnerRef?: string;
  assignee?: string;
  extra?: Record<string, string>;
  area?: string | null;
  price?: string | null;
}
const key = "kh-demo-cases";
export function localDemoCases(): LocalDemoCase[] {
  try {
    return JSON.parse(sessionStorage.getItem(key) ?? "[]") as LocalDemoCase[];
  } catch {
    return [];
  }
}
export function addLocalDemoCase(item: LocalDemoCase) {
  sessionStorage.setItem(
    key,
    JSON.stringify([item, ...localDemoCases()].slice(0, 50)),
  );
}
