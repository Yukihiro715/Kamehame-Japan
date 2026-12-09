"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { tx, type PortalLang } from "../i18n";
import { Button, Loading, Notice } from "../ui";

export interface MapPoint { slug: string; title: string; lat: number; lng: number; exact: boolean }
export interface MapConfig { key: string; id: string }
type Libraries = google.maps.MapsLibrary & google.maps.MarkerLibrary & google.maps.GeocodingLibrary;
let mapsPromise: Promise<Libraries> | undefined;

function loadMaps(key: string, lang: PortalLang) {
  mapsPromise ??= new Promise<void>((resolve, reject) => {
    if (typeof window.google?.maps?.importLibrary === "function") { resolve(); return; }
    const script = document.createElement("script");
    const w = window as Window & { khMapsReady?: () => void; gm_authFailure?: () => void };
    w.khMapsReady = () => { delete w.khMapsReady; resolve(); };
    w.gm_authFailure = () => window.dispatchEvent(new Event("kh-maps-auth-failed"));
    script.src = "https://maps.googleapis.com/maps/api/js?" + new URLSearchParams({
      key, language: lang, region: "JP", loading: "async", callback: "khMapsReady", v: "weekly",
    });
    script.async = true;
    script.onerror = () => { script.remove(); delete w.khMapsReady; reject(new Error("Google Maps unavailable")); };
    document.head.appendChild(script);
  }).then(async () => {
    const [maps, marker, geocoding] = await Promise.all([
      google.maps.importLibrary("maps"), google.maps.importLibrary("marker"), google.maps.importLibrary("geocoding"),
    ]);
    return { ...(maps as google.maps.MapsLibrary), ...(marker as google.maps.MarkerLibrary), ...(geocoding as google.maps.GeocodingLibrary) };
  }).catch((error: unknown) => { mapsPromise = undefined; throw error; });
  return mapsPromise;
}

const JAPAN = { lat: 36.2, lng: 137.5 };
const coords = ({ lat, lng }: MapPoint) => ({ lat, lng });

function fitPoints(map: google.maps.Map, points: MapPoint[]) {
  if (!points.length) { map.setCenter(JAPAN); map.setZoom(5); return; }
  if (points.length === 1) { map.setCenter(coords(points[0])); map.setZoom(12); return; }
  const area = new google.maps.LatLngBounds();
  for (const point of points) area.extend(coords(point));
  map.fitBounds(area, 48);
}

export function ExperienceMap({ config, lang, points, renderCard }: {
  config: MapConfig | null;
  lang: PortalLang;
  points: MapPoint[];
  renderCard: (slug: string, compact: boolean) => ReactNode;
}) {
  const host = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map>();
  const [libraries, setLibraries] = useState<Libraries>();
  const [failed, setFailed] = useState(false);
  const [bounds, setBounds] = useState<google.maps.LatLngBounds>();
  const [selected, setSelected] = useState<string>();
  const [place, setPlace] = useState("");
  const [searchError, setSearchError] = useState("");
  const [searching, setSearching] = useState(false);
  const locationSearch = useRef(0);

  useEffect(() => {
    if (!config) return;
    let live = true;
    const fail = () => { if (live) setFailed(true); };
    window.addEventListener("kh-maps-auth-failed", fail);
    loadMaps(config.key, lang).then((loaded) => {
      if (!live || !host.current) return;
      setMap(new loaded.Map(host.current, {
        center: JAPAN, zoom: 5, mapId: config.id, gestureHandling: "cooperative",
        mapTypeControl: false, streetViewControl: false, fullscreenControl: false,
      }));
      setLibraries(loaded);
    }).catch(fail);
    return () => {
      live = false;
      window.removeEventListener("kh-maps-auth-failed", fail);
    };
  }, [config, lang]);

  useEffect(() => {
    if (!map || failed) return;
    const listener = map.addListener("idle", () => setBounds(map.getBounds()));
    return () => listener.remove();
  }, [map, failed]);

  function resetLocation() {
    locationSearch.current++;
    setSearching(false);
    setSearchError("");
    if (map) fitPoints(map, points);
  }

  // Fit the catalogue on filter changes. Panning only updates the visible list.
  useEffect(() => { if (map) fitPoints(map, points); }, [map, points]);

  useEffect(() => {
    if (!map || !libraries || failed) return;
    const markers = points.map((p) => {
      const pin = new libraries.PinElement({
        background: p.exact ? "#d9641d" : "#f2b48a", borderColor: "#a63d09",
        glyphColor: "#171a21", scale: p.slug === selected ? 1.22 : 0.92,
      });
      const marker = new libraries.AdvancedMarkerElement({ map, position: coords(p), title: p.title, gmpClickable: true, zIndex: p.slug === selected ? 1 : undefined });
      marker.append(pin);
      const select = () => {
        setSelected(p.slug);
        const card = list.current?.querySelector<HTMLElement>(`[data-experience="${CSS.escape(p.slug)}"]`);
        card?.focus({ preventScroll: true });
        card?.scrollIntoView({ block: "nearest" });
      };
      marker.addEventListener("gmp-click", select);
      return { marker, select };
    });
    return () => {
      for (const { marker, select } of markers) {
        marker.removeEventListener("gmp-click", select);
        marker.map = null;
      }
    };
  }, [map, libraries, points, selected, failed]);

  async function searchPlace(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!place.trim() || !libraries || !map) return;
    const attempt = ++locationSearch.current;
    setSearching(true);
    setSearchError("");
    try {
      const { results } = await new libraries.Geocoder().geocode({
        address: place.trim(), region: "jp", componentRestrictions: { country: "JP" },
      });
      if (attempt !== locationSearch.current || !host.current) return;
      const result = results[0];
      if (!result) throw new Error("No location");
      const city = result.types.some((type) => ["locality", "administrative_area_level_1", "administrative_area_level_2"].includes(type));
      if (city) map.fitBounds(result.geometry.viewport, 24);
      else { map.setCenter(result.geometry.location); map.setZoom(12); }
    } catch {
      if (attempt === locationSearch.current && host.current) setSearchError(tx("場所を検索できませんでした。駅名や住所を確認してください。", "Location unavailable. Check the station name or address.", "No se pudo encontrar el lugar. Compruebe la estación o la dirección."));
    } finally {
      if (attempt === locationSearch.current && host.current) setSearching(false);
    }
  }

  const mapError = !config || failed;
  const visible = mapError || !bounds ? points : points.filter((point) => bounds.contains(coords(point)));
  return <div className="pt-map-wrap">
    {mapError ? <Notice>{!config
      ? tx("Google Mapsは設定中です。体験は下の一覧から検索できます。", "Google Maps is being set up. You can search the experiences below.", "Google Maps está en configuración. Puede buscar experiencias abajo.")
      : tx("Google Mapsを読み込めませんでした。体験は下の一覧から検索できます。", "Google Maps could not load. You can search the experiences below.", "No se pudo cargar Google Maps. Puede buscar experiencias abajo.")}</Notice> :
      <form className="pt-map-search" onSubmit={searchPlace}>
        <label className="pt-search"><input type="search" required maxLength={180} value={place} onChange={(e) => setPlace(e.target.value)}
          aria-label={tx("地図の場所を検索", "Search the map by location", "Buscar un lugar en el mapa")}
          placeholder={tx("駅名・住所で地図を検索（例 東京駅）", "Search by station or address", "Buscar por estación o dirección")}/></label>
        <Button type="submit" disabled={!map || searching}>{tx("地図を検索", "Search map", "Buscar")}</Button>
        <Button kind="secondary" disabled={!map} onClick={resetLocation}>{tx("全体を表示", "Show all on map", "Mostrar todo en el mapa")}</Button>
      </form>}
    {searchError && <Notice tone="bad">{searchError}</Notice>}
    <div className={mapError ? undefined : "pt-map-split"}>
      {!mapError && <div>
        {!map && <Loading text={tx("地図を読み込み中…", "Loading map…", "Cargando el mapa…")} />}
        <div ref={host} className="pt-map" role="region" aria-label={tx("体験の地図", "Experience map", "Mapa de experiencias")} />
        <p className="pt-small pt-muted">{tx("濃いピンは集合場所、淡いピンは都道府県のおおよその位置です。", "Dark pins mark meeting points. Light pins show approximate locations.", "Los marcadores oscuros indican puntos de encuentro y los claros ubicaciones aproximadas.")}</p>
      </div>}
      <section aria-label={tx("地図の検索結果", "Map results", "Resultados del mapa")}>
        <p role="status" className="pt-small pt-muted">{tx(`表示中の体験 ${visible.length}件`, `${visible.length} experiences shown`, `${visible.length} experiencias visibles`)}</p>
        <div ref={list} className={mapError ? "pt-catalog-grid" : "pt-map-results"}>
          {visible.map((point) => <div key={point.slug} data-experience={point.slug} tabIndex={-1}
            className={selected === point.slug ? "pt-map-selected" : undefined}>
            {renderCard(point.slug, !mapError)}
          </div>)}
          {!visible.length && <Notice>{tx("地図を移動するか、縮小して体験をお探しください。", "Move or zoom out on the map to find experiences.", "Mueva el mapa o reduzca el zoom para encontrar experiencias.")}</Notice>}
        </div>
      </section>
    </div>
  </div>;
}
