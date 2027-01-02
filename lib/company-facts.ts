/**
 * "At a glance" on the About page: who runs the site and what it lists, as
 * plain facts a visitor, a search engine or an AI assistant can quote.
 *
 * Every value is already public: the operator's details come from the legal
 * notice (lib/legal.ts), the counts from the catalog as it is rendered, the
 * profiles from the Organization data in app/layout.tsx. The operator was
 * established in January 2023 (owner, 2027-01-02). Do not add a figure here
 * that the owner has not confirmed (a team size, a number of guests).
 */
import { catalogFor } from "@/lib/catalog";
import { OPERATOR_DETAILS } from "@/lib/legal";
import type { Lang } from "@/lib/i18n";

export const PROFILES = [
  { label: "Instagram", href: "https://www.instagram.com/kamehame.japan/" },
  { label: "Facebook", href: "https://www.facebook.com/kamehame.japan/" },
] as const;

export interface FactRow { label: string; text?: string; links?: { label: string; href: string }[] }

const COPY: Record<Lang, {
  heading: string; service: string; business: string; businessText: string; operator: string; operatorName: string; established: string; establishedText: string; address: string;
  corporate: string; corporateNote: string; listed: string; listedText: (experiences: number, cities: string[]) => string;
  languages: string; languagesText: string; contact: string; contactPage: string; profiles: string; legal: string; legalNotice: string;
}> = {
  en: {
    heading: "At a glance", service: "Service", business: "What we do",
    businessText: "Online booking of hands-on experiences in Japan for visitors from overseas: cultural experiences, cooking classes, craft workshops and golf, each hosted by a local expert.",
    operator: "Operated by", operatorName: "Prosent Inc.", established: "Company established", establishedText: "January 2023", address: "Address", corporate: "Corporate number", corporateNote: " (Japan National Tax Agency corporate number)",
    listed: "Experiences listed", listedText: (n, c) => `${n} experiences in ${c.length} cities: ${c.join(", ")}.`,
    languages: "Site languages", languagesText: "English, Spanish, Japanese, French, Traditional Chinese and Korean",
    contact: "Contact", contactPage: "Contact form", profiles: "Official profiles", legal: "Legal", legalNotice: "Legal notice",
  },
  es: {
    heading: "En resumen", service: "Servicio", business: "Qué hacemos",
    businessText: "Reserva en línea de experiencias prácticas en Japón para visitantes del extranjero: experiencias culturales, clases de cocina, talleres de artesanía y golf, cada una con un experto local como anfitrión.",
    operator: "Empresa operadora", operatorName: "Prosent Inc.", established: "Constitución de la empresa", establishedText: "Enero de 2023", address: "Dirección", corporate: "Número corporativo", corporateNote: " (número corporativo de la Agencia Tributaria Nacional de Japón)",
    listed: "Experiencias publicadas", listedText: (n, c) => `${n} experiencias en ${c.length} ciudades: ${c.join(", ")}.`,
    languages: "Idiomas del sitio", languagesText: "inglés, español, japonés, francés, chino tradicional y coreano",
    contact: "Contacto", contactPage: "Formulario de contacto", profiles: "Perfiles oficiales", legal: "Información legal", legalNotice: "Aviso legal",
  },
  ja: {
    heading: "基本情報", service: "サービス名", business: "事業内容",
    businessText: "海外から日本を訪れる方に向けた体験のオンライン予約サービスです。文化体験、料理教室、工芸のワークショップ、ゴルフを掲載し、いずれもその道の専門家がご案内します。",
    operator: "運営会社", operatorName: "Prosent Inc.(株式会社プロセント)", established: "会社設立", establishedText: "2023年1月", address: "所在地", corporate: "法人番号", corporateNote: "",
    listed: "掲載している体験", listedText: (n, c) => `${c.length}都市で${n}件の体験を掲載しています(${c.join("、")})。`,
    languages: "対応言語", languagesText: "英語、スペイン語、日本語、フランス語、繁体字中国語、韓国語",
    contact: "お問い合わせ", contactPage: "お問い合わせフォーム", profiles: "公式アカウント", legal: "法定表示", legalNotice: "特定商取引法に基づく表記",
  },
  fr: {
    heading: "En bref", service: "Service", business: "Notre activité",
    businessText: "Réservation en ligne d'expériences au Japon pour les visiteurs venus de l'étranger : expériences culturelles, cours de cuisine, ateliers d'artisanat et golf, chacune animée par un expert local.",
    operator: "Société exploitante", operatorName: "Prosent Inc.", established: "Création de la société", establishedText: "Janvier 2023", address: "Adresse", corporate: "Numéro d'entreprise", corporateNote: " (numéro d'entreprise de l'Agence nationale des impôts du Japon)",
    listed: "Expériences proposées", listedText: (n, c) => `${n} expériences dans ${c.length} villes : ${c.join(", ")}.`,
    languages: "Langues du site", languagesText: "anglais, espagnol, japonais, français, chinois traditionnel et coréen",
    contact: "Contact", contactPage: "Formulaire de contact", profiles: "Comptes officiels", legal: "Mentions légales", legalNotice: "Mentions légales",
  },
  "zh-tw": {
    heading: "基本資訊", service: "服務名稱", business: "服務內容",
    businessText: "為海外旅客提供日本體驗的線上預約服務，包含文化體驗、料理教室、工藝工作坊與高爾夫，每項體驗皆由在地專家帶領。",
    operator: "營運公司", operatorName: "Prosent Inc.", established: "公司成立", establishedText: "2023年1月", address: "地址", corporate: "法人編號", corporateNote: "(日本國稅廳法人編號)",
    listed: "刊登的體驗", listedText: (n, c) => `在 ${c.length} 座城市刊登 ${n} 項體驗：${c.join("、")}。`,
    languages: "網站語言", languagesText: "英文、西班牙文、日文、法文、繁體中文、韓文",
    contact: "聯絡方式", contactPage: "聯絡表單", profiles: "官方帳號", legal: "法定標示", legalNotice: "法定標示(特定商取引法)",
  },
  ko: {
    heading: "기본 정보", service: "서비스명", business: "사업 내용",
    businessText: "해외에서 일본을 찾는 여행자를 위한 체험 온라인 예약 서비스입니다. 문화 체험, 요리 교실, 공예 워크숍, 골프를 소개하며, 모든 체험은 현지 전문가가 진행합니다.",
    operator: "운영 회사", operatorName: "Prosent Inc.", established: "회사 설립", establishedText: "2023년 1월", address: "소재지", corporate: "법인 번호", corporateNote: " (일본 국세청 법인 번호)",
    listed: "등록된 체험", listedText: (n, c) => `${c.length}개 도시에서 ${n}개의 체험을 소개합니다: ${c.join(", ")}.`,
    languages: "지원 언어", languagesText: "영어, 스페인어, 일본어, 프랑스어, 중국어 번체, 한국어",
    contact: "문의", contactPage: "문의 양식", profiles: "공식 계정", legal: "법적 고지", legalNotice: "법적 고지",
  },
};

export function companyFacts(lang: Lang): { heading: string; rows: FactRow[] } {
  const c = COPY[lang];
  const catalog = catalogFor(lang);
  const o = OPERATOR_DETAILS;
  return {
    heading: c.heading,
    rows: [
      { label: c.service, text: "KAMEHAME JAPAN" },
      { label: c.business, text: c.businessText },
      { label: c.operator, links: [{ label: c.operatorName, href: o.site }] },
      { label: c.established, text: c.establishedText },
      { label: c.address, text: lang === "ja" ? o.addressJa : o.addressEn },
      { label: c.corporate, text: o.corporateNumber + c.corporateNote },
      { label: c.listed, text: c.listedText(catalog.experiences.length, catalog.cities.map((city) => city.title)) },
      { label: c.languages, text: c.languagesText },
      { label: c.contact, links: [{ label: o.email, href: `mailto:${o.email}` }, { label: c.contactPage, href: `/${lang}/contact/` }] },
      { label: c.profiles, links: PROFILES.map((p) => ({ ...p })) },
      { label: c.legal, links: [{ label: c.legalNotice, href: `/${lang}/legal/` }] },
    ],
  };
}
