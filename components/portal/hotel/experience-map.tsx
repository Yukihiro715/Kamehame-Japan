"use client";

import { useEffect, useRef, useState } from "react";
import { Loading, Notice } from "../ui";

/** A point on the partner experience map. Exact pins come from the catalogue;
 *  the rest sit on their prefecture's centre, nudged apart so they stay clickable. */
export interface MapPoint { slug: string; title: string; area: string; price: string; img: string; lat: number; lng: number; exact: boolean }

const LEAFLET_JS = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js";
const LEAFLET_CSS = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css";

type LeafletNS = typeof import("leaflet");
let leafletPromise: Promise<LeafletNS> | null = null;
/** Loads Leaflet once from the CDN; the portal bundle stays free of map code until the map view is opened. */
function loadLeaflet(): Promise<LeafletNS> {
  if (leafletPromise) return leafletPromise;
  leafletPromise = new Promise((resolve, reject) => {
    const w = window as unknown as { L?: LeafletNS };
    if (w.L) { resolve(w.L); return; }
    if (!document.querySelector(`link[href="${LEAFLET_CSS}"]`)) {
      const css = document.createElement("link"); css.rel = "stylesheet"; css.href = LEAFLET_CSS; css.crossOrigin = "anonymous"; document.head.appendChild(css);
    }
    const script = document.createElement("script");
    script.src = LEAFLET_JS; script.async = true; script.crossOrigin = "anonymous";
    script.onload = () => (w.L ? resolve(w.L) : reject(new Error("Leaflet did not initialise")));
    script.onerror = () => { leafletPromise = null; reject(new Error("map library failed to load")); };
    document.head.appendChild(script);
  });
  return leafletPromise;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));

export function ExperienceMap({ points, en, onSelect }: { points: MapPoint[]; en: boolean; onSelect: (slug: string) => void }) {
  const host = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);
  const layerRef = useRef<import("leaflet").LayerGroup | null>(null);
  const select = useRef(onSelect);
  useEffect(() => { select.current = onSelect; }, [onSelect]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    let live = true;
    loadLeaflet().then((L) => {
      if (!live || !host.current || mapRef.current) return;
      const map = L.map(host.current, { scrollWheelZoom: false, zoomControl: true }).setView([36.2, 137.5], 5);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors' }).addTo(map);
      mapRef.current = map; layerRef.current = L.layerGroup().addTo(map);
      setState("ready");
    }).catch(() => { if (live) setState("error"); });
    return () => { live = false; };
  }, []);
  useEffect(() => () => { mapRef.current?.remove(); mapRef.current = null; layerRef.current = null; }, []);

  useEffect(() => {
    const map = mapRef.current, layer = layerRef.current;
    if (state !== "ready" || !map || !layer) return;
    const L = (window as unknown as { L: LeafletNS }).L;
    layer.clearLayers();
    if (!points.length) return;
    const icon = (exact: boolean) => L.divIcon({ className: `pt-map-pin${exact ? "" : " pt-map-pin-area"}`, html: '<span></span>', iconSize: [18, 18], iconAnchor: [9, 9], popupAnchor: [0, -10] });
    for (const p of points) {
      const marker = L.marker([p.lat, p.lng], { icon: icon(p.exact), title: p.title, keyboard: true });
      const el = document.createElement("div");
      el.className = "pt-map-popup";
      el.innerHTML = `<img src="${esc(p.img)}" alt=""/><b>${esc(p.title)}</b><small>${esc(p.area)} · ${esc(p.price)}</small>${p.exact ? "" : `<small>${en ? "Approximate location (prefecture)" : "位置はおおよそ(都道府県)です"}</small>`}<button type="button" class="pt-btn pt-btn-primary pt-btn-small">${en ? "Referral link & PDF" : "紹介用リンク・PDFを作成する"}</button>`;
      el.querySelector("button")!.addEventListener("click", () => select.current(p.slug));
      marker.bindPopup(el, { maxWidth: 260 });
      marker.addTo(layer);
    }
    const bounds = L.latLngBounds(points.map((p) => [p.lat, p.lng] as [number, number]));
    map.fitBounds(bounds.pad(0.25), { maxZoom: 11 });
  }, [points, state, en]);

  return <div className="pt-map-wrap">
    {state === "error" && <Notice tone="bad">{en ? "The map could not be loaded. Check your connection and try again, or use the card view." : "地図を読み込めませんでした。通信状況を確認して再読み込みするか、カード表示をご利用ください。"}</Notice>}
    {state === "loading" && <Loading text={en ? "Loading map…" : "地図を読み込み中…"} />}
    <div ref={host} className="pt-map" role="region" aria-label={en ? "Experience map" : "体験の地図"} />
    <p className="pt-small pt-muted">{en ? "Orange pins are exact meeting points; pale pins mark the prefecture only. The address of each venue comes with a confirmed booking." : "濃いピンは集合場所の位置、淡いピンは都道府県のおおよその位置です。各会場の住所は予約確定後にご案内します。"}</p>
  </div>;
}
