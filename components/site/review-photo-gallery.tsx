"use client";

import { useOverlayHistory } from "./use-overlay-history";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { t, type Lang } from "@/lib/i18n";
import styles from "./review-photo-gallery.module.css";

const labels = {
  en: { previous: "Previous photo", next: "Next photo", swipe: "Swipe or use the arrows to browse" },
  ko: { previous: "이전 사진", next: "다음 사진", swipe: "왼쪽이나 오른쪽 화살표를 사용하여 브라우징하세요" },
  ja: { previous: "前の写真", next: "次の写真", swipe: "左右にスワイプ、または矢印で切り替え" },
  es: { previous: "Foto anterior", next: "Foto siguiente", swipe: "Desliza o usa las flechas para ver las fotos" },
  fr: { previous: "Photo précédente", next: "Photo suivante", swipe: "Balayez ou utilisez les flèches pour parcourir les photos" },
  "zh-tw": { previous: "上一張照片", next: "下一張照片", swipe: "左右滑動或使用箭頭切換照片" },
};
const thumb = (src: string) => src.replace(/\.webp$/, "-600.webp");

export function ReviewPhotoGallery({ photos, alts, label, lang }: { photos: string[]; alts: string[]; label: string; lang: Lang }) {
  // Keep the review readable even when a media variant is missing.
  const [failed, setFailed] = useState<string[]>([]);
  const available = photos.filter((src) => !failed.includes(src));
  const thumbnail = (src: string) => failed.includes(thumb(src)) ? src : thumb(src);
  const unavailable = (src: string) => {
    setFailed((prev) => prev.includes(src) ? prev : [...prev, src]);
  };
  const dialog = useRef<HTMLDialogElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const current = useRef(0);
  const [index, setIndex] = useState(0);
  const { view, show: showPhoto, close } = useOverlayHistory<number>();
  const open = view !== null && available.length > 0;
  const D = t(lang).detail;
  const c = labels[lang];

  const show = (i: number, button: HTMLButtonElement) => {
    opener.current = button;
    showPhoto(i);
  };
  useEffect(() => {
    if (!open || view === null) {
      dialog.current?.close();
      return;
    }
    current.current = Math.min(view, available.length - 1);
    dialog.current?.showModal();
    track.current?.scrollTo({ left: current.current * track.current.clientWidth, behavior: "instant" });
  }, [open, view, available.length]);
  const go = (i: number) => {
    const next = (i + available.length) % available.length;
    track.current?.scrollTo({ left: next * track.current.clientWidth, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };


  useEffect(() => {
    if (!open) return;
    const body = document.body;
    const overflow = body.style.overflow;
    const rootOverflow = document.documentElement.style.overflow;
    const modal = body.dataset.khModal;
    // eslint-disable-next-line react-hooks/immutability -- DOM scroll lock is external state, restored by this effect cleanup
    body.style.overflow = "hidden";
    // eslint-disable-next-line react-hooks/immutability -- DOM scroll lock is external state, not a React prop
    document.documentElement.style.overflow = "hidden";
    // eslint-disable-next-line react-hooks/immutability -- external DOM marker for modal scroll locking
    body.dataset.khModal = "1";
    // Keep the current photo in view when the phone rotates or the window resizes.
    const resize = new ResizeObserver(() => {
      const el = track.current;
      if (el) el.scrollTo({ left: current.current * el.clientWidth, behavior: "instant" });
    });
    if (track.current) resize.observe(track.current);
    return () => {
      resize.disconnect();
      body.style.overflow = overflow;
      document.documentElement.style.overflow = rootOverflow;
      if (modal === undefined) delete body.dataset.khModal;
      else body.dataset.khModal = modal;
    };
  }, [open]);

  if (!available.length) return null;
  return <>
    <div className={styles.photos} role="group" aria-label={label}>
      {available.map((src, i) => <button key={src} type="button" className={styles.photo} aria-haspopup="dialog" onClick={(e) => show(i, e.currentTarget)}>
        <img src={thumbnail(src)} onError={() => unavailable(thumbnail(src))} width={84} height={112} alt={alts[photos.indexOf(src)]} loading="lazy" decoding="async" />
      </button>)}
    </div>
    <dialog ref={dialog} className={styles.viewer} aria-label={label}
      onCancel={(e) => { e.preventDefault(); close(); }}
      onClose={() => { opener.current?.focus({ preventScroll: true }); }}
      onClick={(e) => { if (e.target === e.currentTarget) close(); }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); go(current.current + (e.key === "ArrowLeft" ? -1 : 1)); }
      }}>
      <div className={styles.panel}>
        <header className={styles.header}>
          <span aria-live="polite" aria-atomic="true">{D.photoOf(index + 1, available.length)}</span>
          <button type="button" autoFocus onClick={close} aria-label={D.close}><X size={24} /></button>
        </header>
        <div ref={track} className={styles.track} onScroll={(e) => {
          const el = e.currentTarget;
          if (!el.clientWidth) return;
          const i = Math.min(available.length - 1, Math.max(0, Math.round(el.scrollLeft / el.clientWidth)));
          current.current = i;
          setIndex(i);
        }}>
          {available.map((src, i) => <figure key={src} className={styles.slide}>
            <img src={open ? src : undefined} onError={() => {
              if (!open) return;
              close();
              unavailable(src);
            }} alt={alts[photos.indexOf(src)]} width={1200} height={1600} draggable={false} />
          </figure>)}
        </div>
        <footer className={styles.footer}>
          <div className={styles.controls}>
            <button type="button" aria-label={c.previous} onClick={() => go(current.current - 1)}><ChevronLeft size={26} /></button>
            <div className={styles.thumbs} role="group" aria-label={D.gallery}>
              {available.map((src, i) => <button key={src} type="button" aria-label={D.photoOf(i + 1, available.length)} aria-pressed={index === i} onClick={() => go(i)}>
                <img src={thumbnail(src)} onError={() => unavailable(thumbnail(src))} alt="" width={36} height={48} loading="lazy" />
              </button>)}
            </div>
            <button type="button" aria-label={c.next} onClick={() => go(current.current + 1)}><ChevronRight size={26} /></button>
          </div>
          <p>{c.swipe}</p>
        </footer>
      </div>
    </dialog>
  </>;
}
