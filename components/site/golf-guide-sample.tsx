import { ArrowUpRight, FileText } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import styles from "./golf-guide-sample.module.css";

const copy = {
  en: {
    eyebrow: "YOUR PERSONAL GOLF GUIDE",
    title: "Your golf day, clearly planned.",
    body: "Getting to the course, your schedule, rental equipment and what to pay on the day — your booking comes with a guide tailored to your arrangements.",
    pages: ["Your day at a glance", "Step-by-step directions", "Costs & essentials"],
    button: "View the sample guide",
    meta: "English PDF · 3 pages · opens in a new tab",
    note: "An anonymised example based on a real booking. The route is illustrative. Your booking guide confirms the schedule and costs. Cover artwork is an illustration.",
    alt: "Preview of sample golf guide page",
  },
  ko: {
    eyebrow: "당신의 개인 골프 가이드",
    title: "당신의 골프 일, 분명하게 계획되었습니다.",
    body: "코스에 도착, 당신의 일정, 렌탈 장비, 그리고 당일 지불할 금액 — 당신의 예약은 당신의安排에 맞게 맞춤 가이드와 함께 제공됩니다.",
    pages: ["당신의 하루 한 눈에 보기", "逐步 지침", "비용 및 필수 항목"],
    button: "샘플 가이드 보기",
    meta: "영어 PDF · 3페이지 · 새 탭에서 열림",
    note: "실제 예약을 기반으로 한 익명화된 예시입니다. 노선은 일러스트레이션입니다. 예약 가이드에서 일정과 비용을 확인하십시오. 커버 아트워크는 일러스트레이션입니다.",
    alt: "Preview of sample golf guide page",
  },
  ja: {
    eyebrow: "ご予約後に届く専用ガイド",
    title: "当日の流れがわかる、あなたのゴルフガイド。",
    body: "コースへの行き方、当日のスケジュール、レンタル用品、現地でのお支払いまで。ご予約内容に合わせたガイドをお送りします。",
    pages: ["当日の概要", "詳しいアクセス案内", "費用と持ち物"],
    button: "ガイドのサンプルを見る",
    meta: "英語PDF・全3ページ・別タブで開きます",
    note: "実際の手配をもとに個人情報を削除したサンプルです。掲載ルートは参考例です。当日の時刻・費用はご予約後のガイドでご案内します。表紙はイラストです。",
    alt: "ゴルフガイドのサンプルページ",
  },
  es: {
    eyebrow: "SU GUÍA PERSONAL DE GOLF",
    title: "Su día de golf, bien organizado.",
    body: "Cómo llegar al campo, el horario, el equipo de alquiler y los pagos del día: su reserva incluye una guía adaptada a los servicios confirmados.",
    pages: ["Su día de un vistazo", "Cómo llegar, paso a paso", "Costes y preparativos"],
    button: "Ver la guía de ejemplo",
    meta: "PDF en inglés · 3 páginas · se abre en otra pestaña",
    note: "Ejemplo anonimizado basado en una reserva real. El itinerario es orientativo. La guía de su reserva confirma los horarios y los costes. La portada es una ilustración.",
    alt: "Vista previa de una página de la guía de golf",
  },
  fr: {
    eyebrow: "VOTRE GUIDE DE GOLF PERSONNALISÉ",
    title: "Votre journée de golf, bien préparée.",
    body: "L’accès au parcours, le programme, le matériel de location et les frais à régler sur place : votre réservation comprend un guide adapté aux prestations confirmées.",
    pages: ["Votre journée en un coup d’œil", "Votre trajet, étape par étape", "Budget et préparatifs"],
    button: "Voir le guide d’exemple",
    meta: "PDF en anglais · 3 pages · nouvel onglet",
    note: "Exemple anonymisé tiré d’une réservation réelle. Le trajet est indicatif. Votre guide de réservation confirme les horaires et les frais. La couverture est une illustration.",
    alt: "Aperçu d’une page du guide de golf",
  },
  "zh-tw": {
    eyebrow: "預訂後的專屬高爾夫指南",
    title: "讓您的高爾夫行程，一目了然。",
    body: "從球場交通、當日流程、租借球具到現場付款，我們會依照您的預訂安排提供專屬指南。",
    pages: ["當日行程概覽", "詳細交通指引", "費用與行前準備"],
    button: "查看指南範例",
    meta: "英文PDF・共3頁・於新分頁開啟",
    note: "此範例根據實際預訂製作，已移除個人資料。所列路線僅供參考。實際時刻與費用會在您的預訂指南中確認。封面為插畫。",
    alt: "高爾夫指南範例頁面預覽",
  },
} satisfies Record<Lang, { eyebrow: string; title: string; body: string; pages: string[]; button: string; meta: string; note: string; alt: string }>;

const pdf = "/guides/kamehame-golf-day-sample.pdf";

export function GolfGuideSampleLink({ lang, href }: { lang: Lang; href: string }) {
  return <a className={styles.button} href={href}><FileText size={18} aria-hidden="true" />{copy[lang].button}<ArrowUpRight size={17} aria-hidden="true" /></a>;
}

export function GolfGuideSample({ lang }: { lang: Lang }) {
  const c = copy[lang];
  return (
    <section className={`xp-section ${styles.section}`} id="sample-guide" aria-labelledby="sample-guide-title">
      <div className={styles.intro}>
        <span className={styles.eyebrow}>{c.eyebrow}</span>
        <h2 id="sample-guide-title">{c.title}</h2>
        <p>{c.body}</p>
      </div>
      <div className={styles.pages}>
        {c.pages.map((label, i) => (
          <a key={label} className={styles.page} href={`${pdf}#page=${i + 1}`} target="_blank" rel="noopener noreferrer" aria-label={`${label} — ${c.meta}`}>
            <img src={`/images/golf-guide/sample-page-${i + 1}.webp`} width={540} height={760} alt={`${c.alt} ${i + 1}`} loading="lazy" decoding="async" />
            <span><small>0{i + 1}</small>{label}<ArrowUpRight size={15} aria-hidden="true" /></span>
          </a>
        ))}
      </div>
      <div className={styles.action}>
        <a className={styles.button} href={pdf} target="_blank" rel="noopener noreferrer"><FileText size={18} aria-hidden="true" />{c.button}<ArrowUpRight size={17} aria-hidden="true" /></a>
        <p className={styles.meta}>{c.meta}</p>
      </div>
      <p className={styles.note}>{c.note}</p>
    </section>
  );
}
