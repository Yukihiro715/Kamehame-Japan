import type { PdfLang } from "./lang-pick";
import { partnerExperienceOrder } from "./experience-sort";
import { catalogFor } from "@/lib/catalog";
import { listPrice } from "@/lib/pricing";
import { randomId, type SqlDb } from "@/lib/referral/db";
import { bad, notFound } from "./util";
import type { BrochureBrand, BrochureContactOptions, BrochurePrice, BrochureExperience } from "./brochure-types";

import { brochureContactError } from "./brochure-contact";

function text(value: unknown, max: number, required = false) {
  if (typeof value !== "string" || value.trim().length > max || /[\x00-\x1f\x7f]/.test(value) || (required && !value.trim())) throw bad("brochure_invalid", "入力内容・文字数をご確認ください / Please check the entered values and lengths.");
  return value.trim();
}
export function validateBrand(input: Record<string, unknown>): BrochureBrand {
  const brand: BrochureBrand = { companyName: text(input.companyName, 80, true), accentColor: text(input.accentColor, 7), contactEmail: text(input.contactEmail, 120), contactPhone: text(input.contactPhone, 40), contactUrl: text(input.contactUrl, 240), logoDataUrl: input.logoDataUrl === null ? null : text(input.logoDataUrl, 280000) };
  if (!/^#[\da-f]{6}$/i.test(brand.accentColor)) throw bad("brochure_color", "カラーを選択してください / Choose a color.");
  if (brand.contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(brand.contactEmail)) throw bad("brochure_email", "メールアドレスをご確認ください / Check the email address.");
  if (brand.contactUrl) {
    let url: URL; try { url = new URL(brand.contactUrl); } catch { throw bad("brochure_url", "https:// から始まるURLを入力してください / Enter an HTTPS URL."); }
    if (url.protocol !== "https:" || url.username || url.password) throw bad("brochure_url", "https:// から始まるURLを入力してください / Enter an HTTPS URL.");
  }
  if (brand.logoDataUrl) {
    if (!/^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(brand.logoDataUrl)) throw bad("brochure_logo", "ロゴを再選択してください / Select the logo again.");
    let bytes: string; try { bytes = atob(brand.logoDataUrl.split(',')[1]); } catch { throw bad("brochure_logo"); }
    const u32 = (offset: number) => Array.from(bytes.slice(offset, offset + 4)).reduce((n, c) => n * 256 + c.charCodeAt(0), 0);
    if (!bytes.startsWith('\x89PNG\r\n\x1a\n') || bytes.slice(12,16) !== 'IHDR' || bytes.length < 45 || u32(16) < 1 || u32(20) < 1 || u32(16) > 1200 || u32(20) > 1200) throw bad("brochure_logo", "ロゴを再選択してください / Select the logo again.");
  }
  if (input.contactOptions !== undefined) {
    const raw = input.contactOptions;
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw bad('brochure_contacts');
    const c = raw as Record<string, unknown>;
    for (const key of ['showEmail','showPhone','showUrl','qrEnabled']) if (typeof c[key] !== 'boolean') throw bad('brochure_contacts');
    if (!['website','line','whatsapp','other'].includes(String(c.qrType))) throw bad('brochure_contacts');
    brand.contactOptions = { showEmail: c.showEmail as boolean, showPhone: c.showPhone as boolean, showUrl: c.showUrl as boolean,
      qrEnabled: c.qrEnabled as boolean, qrType: c.qrType as BrochureContactOptions['qrType'],
      qrUrl: text(c.qrUrl, 240), whatsappPhone: text(c.whatsappPhone, 40), captionJa: text(c.captionJa, 60), captionEn: text(c.captionEn, 60) };
  }
  const contactError = brochureContactError(brand);
  if (contactError) throw bad('brochure_contacts', contactError);
  return brand;
}
export function brochureExperiences() {
  const forLang = (lang: PdfLang): BrochureExperience[] => partnerExperienceOrder(catalogFor(lang).experiences).filter(x => x.status === "live").map(x => {
    const price = listPrice(x, lang);
    return { slug: x.slug, img: x.img, detailImg: x.gallery?.find(image => image.img !== x.img)?.img, title: x.title, tagline: x.tagline, area: x.area, duration: x.duration, group: x.group, highlights: x.whatYoullDo.slice(0,3), basePrice: price.price, priceUnit: price.unit };
  });
  return { ja: forLang('ja'), en: forLang('en'), es: forLang('es') };
}
export function validatePrice(input: Record<string, unknown>): { slug: string; value: BrochurePrice } {
  const slug = text(input.slug, 120, true);
  if (!catalogFor('ja').experiences.some(x => x.slug === slug && x.status === 'live')) throw notFound();
  if (input.priceJpy !== null && (typeof input.priceJpy !== 'number' || !Number.isSafeInteger(input.priceJpy) || input.priceJpy < 1 || input.priceJpy > 100000000)) throw bad('brochure_price', '案内価格は1〜100,000,000円の整数で入力してください / Enter a whole-yen price from 1 to 100,000,000.');
  if (input.priceUnit !== 'person' && input.priceUnit !== 'group') throw bad('brochure_unit');
  const priceMode = input.priceMode ?? (input.priceJpy === null ? 'inquiry' : 'fixed');
  if (!['fixed','inquiry','unset'].includes(String(priceMode)) || (priceMode === 'fixed' ? input.priceJpy === null : input.priceJpy !== null)) throw bad('brochure_price', '金額を入力するか「料金を非表示」を選択してください / Enter a price or choose Hide price.');
  return { slug, value: { priceJpy: input.priceJpy as number | null, priceUnit: input.priceUnit, priceMode: priceMode as BrochurePrice['priceMode'], priceNote: text(input.priceNote, 180), priceNoteEn: text(input.priceNoteEn ?? input.priceNote, 180) } };
}
export async function readBrochureConfig(db: SqlDb, hotelId: string) {
  const hotel = await db.first<{ name: string }>('SELECT name FROM hotels WHERE id=?', [hotelId]);
  if (!hotel) throw notFound();
  const brand = await db.first<BrochureBrand>(`SELECT company_name AS companyName,logo_data_url AS logoDataUrl,accent_color AS accentColor,contact_email AS contactEmail,contact_phone AS contactPhone,contact_url AS contactUrl FROM partner_brochure_brands WHERE hotel_id=?`, [hotelId]);
  const contacts = await db.first<{ options: string }>('SELECT options_json AS options FROM partner_brochure_contacts WHERE hotel_id=?', [hotelId]);
  if (brand && contacts) brand.contactOptions = JSON.parse(contacts.options) as BrochureContactOptions;
  const rows = await db.all<BrochurePrice & { slug: string }>(`SELECT p.experience_slug AS slug,p.price_jpy AS priceJpy,p.price_unit AS priceUnit,p.price_note AS priceNote,COALESCE(o.price_note_en,p.price_note) AS priceNoteEn,COALESCE(o.price_mode,CASE WHEN p.price_jpy IS NULL THEN 'inquiry' ELSE 'fixed' END) AS priceMode FROM partner_brochure_prices p LEFT JOIN partner_brochure_options o ON o.hotel_id=p.hotel_id AND o.experience_slug=p.experience_slug WHERE p.hotel_id=?`, [hotelId]);
  return { brand: brand ?? { companyName: hotel.name, logoDataUrl: null, accentColor: '#b74908', contactEmail: '', contactPhone: '', contactUrl: '' }, prices: Object.fromEntries(rows.map(({ slug, ...price }) => [slug, price])) };
}
export async function saveBrochureBrand(db: SqlDb, hotelId: string, input: Record<string, unknown>, by: string) {
  // Old cached clients may still send only the original brand fields.
  const previous = input.contactOptions === undefined ? await db.first<{options: string}>('SELECT options_json AS options FROM partner_brochure_contacts WHERE hotel_id=?', [hotelId]) : null;
  const v = validateBrand({ ...input, ...(previous ? { contactOptions: JSON.parse(previous.options) } : {}) }), at = new Date().toISOString();
  await db.batch([
    { sql: `INSERT INTO partner_brochure_brands VALUES (?,?,?,?,?,?,?,?,?) ON CONFLICT(hotel_id) DO UPDATE SET company_name=excluded.company_name,logo_data_url=excluded.logo_data_url,accent_color=excluded.accent_color,contact_email=excluded.contact_email,contact_phone=excluded.contact_phone,contact_url=excluded.contact_url,updated_at=excluded.updated_at,updated_by=excluded.updated_by`, params: [hotelId,v.companyName,v.logoDataUrl,v.accentColor,v.contactEmail,v.contactPhone,v.contactUrl,at,by] },
    ...(v.contactOptions ? [{ sql: `INSERT INTO partner_brochure_contacts(hotel_id,options_json) VALUES (?,?) ON CONFLICT(hotel_id) DO UPDATE SET options_json=excluded.options_json`, params: [hotelId,JSON.stringify(v.contactOptions)] }] : []),
    { sql: `INSERT INTO audit_logs(id,at,actor,action,target_type,target_id,after_json) VALUES (?,?,?,'partner.brochure.brand','hotel',?,?)`, params: [randomId(),at,by,hotelId,JSON.stringify({ companyName:v.companyName,accentColor:v.accentColor,hasLogo:!!v.logoDataUrl,contactOptions:v.contactOptions })] },
  ]);
  return v;
}
export async function saveBrochurePrice(db: SqlDb, hotelId: string, input: Record<string, unknown>, by: string) {
  const previous = input.priceNoteEn === undefined ? await db.first<{note:string}>(`SELECT price_note_en AS note FROM partner_brochure_options WHERE hotel_id=? AND experience_slug=?`,[hotelId,String(input.slug)]) : null;
  const { slug, value: v } = validatePrice({...input,priceNoteEn:input.priceNoteEn ?? previous?.note ?? input.priceNote}), at = new Date().toISOString();
  await db.batch([
    { sql: `INSERT INTO partner_brochure_prices VALUES (?,?,?,?,?,?,?) ON CONFLICT(hotel_id,experience_slug) DO UPDATE SET price_jpy=excluded.price_jpy,price_unit=excluded.price_unit,price_note=excluded.price_note,updated_at=excluded.updated_at,updated_by=excluded.updated_by`, params: [hotelId,slug,v.priceJpy,v.priceUnit,v.priceNote,at,by] },
    { sql: `INSERT INTO partner_brochure_options(hotel_id,experience_slug,price_mode,price_note_en) VALUES (?,?,?,?) ON CONFLICT(hotel_id,experience_slug) DO UPDATE SET price_mode=excluded.price_mode,price_note_en=excluded.price_note_en`,params:[hotelId,slug,v.priceMode,v.priceNoteEn] },
    { sql: `INSERT INTO audit_logs(id,at,actor,action,target_type,target_id,after_json) VALUES (?,?,?,'partner.brochure.price','hotel',?,?)`, params: [randomId(),at,by,hotelId,JSON.stringify({slug,...v})] },
  ]);
  return v;
}
