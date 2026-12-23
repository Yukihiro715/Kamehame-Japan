import { ArrowRight, ShieldCheck } from "lucide-react";
import { ReviewPhotoGallery } from "./review-photo-gallery";
import { Stars } from "@/components/site/reviews";
import { reviewDate, reviewsFor, type Review } from "@/lib/published-reviews";
import { golfReviewTranslationFor } from "@/lib/review-translations";
import { SITE_GOLF_REVIEW_ID } from "@/lib/site-reviewed-golf";
import { t, type Lang } from "@/lib/i18n";
import styles from "./golf-guest-review.module.css";

const copy = {
  en: { eyebrow: "BOOKED WITH KAMEHAME JAPAN", title: "Guest reviews", read: "Read Tyler’s review", original: "View original in English", translated: "Translated from English", photos: "Photos shared by Tyler · Takane Country Club, Saitama", photoHint: "Tap a photo to enlarge", service: "Golf course booking service", own: "1 review from a verified KAMEHAME booking", alts: ["Three guests smiling together on the course at Takane Country Club", "A guest preparing a tee shot at Takane Country Club", "A tree-lined fairway at Takane Country Club"] },
  ko: { eyebrow: "KAMEHAME JAPAN으로 예약", title: "참가자 후기", read: "Read Tyler’s review", original: "View original in English", translated: "Translated from English", photos: "타일러 · 타카네 컨트리 클럽, 사이타마가 공유한 사진", photoHint: "사진을 탭하여 확대하세요", service: "골프 코스 예약 서비스", own: "1 review from a verified KAMEHAME booking", alts: ["타카네 컨트리 클럽에서 코스에서 함께 미소 짓고 있는 세 명의 손님", "타카네 컨트리 클럽에서 티 샷을 준비하는 손님", "타카네 컨트리 클럽의 나무가 줄지어 있는 페어웨이"] },
  ja: { eyebrow: "KAMEHAME JAPANでご予約のお客様", title: "お客様の口コミ", read: "Tylerさんの口コミを見る", original: "英語の原文を見る", translated: "英語の口コミを日本語に翻訳", photos: "Tylerさん提供の写真 · 高根カントリークラブ（埼玉）", photoHint: "写真をタップすると拡大します", service: "ゴルフ場予約手配サービス", own: "KAMEHAME予約確認済みの口コミ1件", alts: ["高根カントリークラブで笑顔を見せる3人のお客様", "高根カントリークラブでティーショットを構えるお客様", "高根カントリークラブの木々に囲まれたフェアウェイ"] },
  es: { eyebrow: "RESERVADO CON KAMEHAME JAPAN", title: "Opiniones de nuestros clientes", read: "Leer la opinión de Tyler", original: "Ver original en inglés", translated: "Traducido del inglés", photos: "Fotos de Tyler · Takane Country Club, Saitama", photoHint: "Toca una foto para ampliar", service: "Servicio de reserva de campos de golf", own: "1 opinión de una reserva verificada de KAMEHAME", alts: ["Tres visitantes sonriendo en Takane Country Club", "Una visitante preparando su golpe de salida en Takane Country Club", "Una calle rodeada de árboles en Takane Country Club"] },
  fr: { eyebrow: "RÉSERVÉ AVEC KAMEHAME JAPAN", title: "Avis de nos clients", read: "Lire l’avis de Tyler", original: "Voir l’original en anglais", translated: "Traduit de l’anglais", photos: "Photos de Tyler · Takane Country Club, Saitama", photoHint: "Touchez une photo pour agrandir", service: "Service de réservation de parcours de golf", own: "1 avis d’une réservation KAMEHAME vérifiée", alts: ["Trois visiteurs souriants au Takane Country Club", "Une visiteuse préparant son départ au Takane Country Club", "Un fairway bordé d’arbres au Takane Country Club"] },
  "zh-tw": { eyebrow: "透過KAMEHAME JAPAN預訂的旅客", title: "旅客評價", read: "閱讀Tyler的評價", original: "查看英文原文", translated: "由英文原文翻譯", photos: "Tyler提供的照片 · 高根鄉村俱樂部（埼玉）", photoHint: "點擊照片放大", service: "高爾夫球場預訂服務", own: "1則KAMEHAME已驗證預訂評價", alts: ["三位旅客在高根鄉村俱樂部開心合照", "旅客在高根鄉村俱樂部準備開球", "高根鄉村俱樂部綠樹環繞的球道"] },
} satisfies Record<Lang, { eyebrow: string; title: string; read: string; original: string; translated: string; photos: string; photoHint: string; service: string; own: string; alts: string[] }>;

const guestReview = () => reviewsFor("mt-fuji-golf-day").find((r) => r.id === "tyler-takane-2026-11" && r.source === "direct" && r.verified);
const excerpt = "the booking process was quick, easy, informative, and they got me on an awesome course!";
const smallPhoto = (src: string) => src.replace(/\.webp$/, "-600.webp");

/** On the golf landing this explicitly describes the booking service, not a bus tour. */
export function GolfGuestQuote({ lang, landing = false }: { lang: Lang; landing?: boolean }) {
  const review = guestReview();
  if (!review) return null;
  const c = copy[lang];
  const translation = golfReviewTranslationFor(review, lang);
  const href = landing ? `/${lang}/tokyo/mt-fuji-golf-day/#reviews` : "#reviews";
  return (
    <aside className={`${styles.quote} ${landing ? styles.landing : ""}`} aria-label={c.eyebrow}>
      {landing && review.photos?.[0] && <img className={styles.thumbnail} src={smallPhoto(review.photos[0])} width={120} height={160} alt={c.alts[0]} loading="lazy" />}
      <div>
        <p className={styles.eyebrow}>{landing ? c.service : c.eyebrow}</p>
        <Stars rating={review.rating} />
        <blockquote lang={translation ? lang : "en"}>“{translation?.excerpt ?? excerpt}”</blockquote>
        {translation && <p className={styles.original}>{c.translated}</p>}
        <div className={styles.meta}><b>{review.author}</b><span>·</span><time dateTime={review.date}>{reviewDate(review.date!, lang)}</time><span className={styles.verified}><ShieldCheck size={13} aria-hidden="true" />{t(lang).reviewVerified}</span></div>
        <a className={styles.read} href={href}>{c.read}<ArrowRight size={14} aria-hidden="true" /></a>
      </div>
    </aside>
  );
}

const newPhotoCopy = {
  en: { label: (name: string) => `Photos shared by ${name}`, alts: ["Two guests on the golf course", "A guest golfing", "View of the golf course"] },
  ko: { label: (name: string) => `Photos shared by ${name}`, alts: ["골프 코스에 있는 두 명의 손님", "골프를 치는 손님", "골프 코스의 전경"] },
  ja: { label: (name: string) => `${name}さん提供の写真`, alts: ["ゴルフ場での2人の記念写真", "プレー中のお客様", "ゴルフ場の風景"] },
  es: { label: (name: string) => `Fotos compartidas por ${name}`, alts: ["Dos visitantes en el campo de golf", "Un visitante jugando al golf", "Vista del campo de golf"] },
  fr: { label: (name: string) => `Photos partagées par ${name}`, alts: ["Deux visiteurs sur le parcours de golf", "Un visiteur joue au golf", "Vue du parcours de golf"] },
  "zh-tw": { label: (name: string) => `${name}提供的照片`, alts: ["兩位旅客在高爾夫球場合照", "正在打高爾夫球的旅客", "高爾夫球場景色"] },
};

export function GolfGuestReview({ lang, ctaLabel, list }: { lang: Lang; ctaLabel: string; list: Review[] }) {
  if (!list.length) return null;
  const c = copy[lang];
  return (
    <section className={`xp-section ${styles.feature}`} id="reviews" aria-labelledby="golf-guest-title">
      <p className={styles.eyebrow}>{c.eyebrow}</p>
      <h2 id="golf-guest-title">{c.title}</h2>
      {list.map((review) => {
  const translation = golfReviewTranslationFor(review, lang);
  const paragraphs = (translation?.body ?? review.body).split("\n\n");
  const photoLabel = review.id === SITE_GOLF_REVIEW_ID ? newPhotoCopy[lang].label(review.author) : c.photos;
  const photoAlts = review.id === SITE_GOLF_REVIEW_ID ? newPhotoCopy[lang].alts : c.alts;
  return (<article id={review.id} key={review.id} className={styles.story}>
        <header className={styles.storyHeader}>
          <div><Stars rating={review.rating} size={17} /></div>
          <div className={styles.meta}><b>{review.author}</b><span>·</span><time dateTime={review.date}>{reviewDate(review.date!, lang)}</time><span className={styles.verified}><ShieldCheck size={14} aria-hidden="true" />{t(lang).reviewVerified}</span></div>
        </header>
        {translation && <p className={styles.original}>{c.translated}</p>}
        <blockquote lang={translation ? lang : "en"}>{paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</blockquote>
        {translation && <details className={styles.originalDetails}>
          <summary>{c.original}</summary>
          <blockquote lang="en">{review.body.split("\n\n").map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</blockquote>
        </details>}
        {!!review.photos?.length && <figure className={styles.figure}>
          <ReviewPhotoGallery photos={review.photos ?? []} alts={photoAlts} label={photoLabel} lang={lang} />
          <figcaption>{photoLabel}<span className={styles.photoHint}>{c.photoHint}</span></figcaption>
        </figure>}
      </article>);
      })}
      <a className={styles.cta} href="#request-form">{ctaLabel}<ArrowRight size={16} aria-hidden="true" /></a>
    </section>
  );
}
