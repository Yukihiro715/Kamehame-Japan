/** The languages the partner portal's PDFs and mails can be produced in.
 *  Japanese is the source; English is complete; Spanish falls back to English
 *  for any string that has no translation yet. */
export type PdfLang = "ja" | "en" | "es";
export const PDF_LANGS: PdfLang[] = ["ja", "en", "es"];
export const PDF_LANG_NAME: Record<PdfLang, string> = { ja: "日本語", en: "English", es: "Español" };
export const asPdfLang = (v: unknown): PdfLang => (v === "en" || v === "es" ? v : "ja");
/** One string per language, with Spanish defaulting to the English text. */
export const pick = (lang: string | null | undefined, ja: string, en: string, es: string = en): string => (lang === "es" ? es : lang === "en" ? en : ja);
