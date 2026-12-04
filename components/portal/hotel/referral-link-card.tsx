"use client";

import { useCallback, useEffect, useState } from "react";
import { api, errorText } from "../client";
import { t, tx } from "../i18n";
import { usePortal } from "../shell";
import { Button, Card, CopyLink, Loading, Notice } from "../ui";

interface MaterialLink { id: string; experience: string | null; medium: string; kind: string; url: string }

/** The site-wide referral link and QR (every experience, credited to the site).
 *  Lives on the dashboard; per-experience links are made from the catalogue. */
export function ReferralLinkCard() {
  const { hotel, me } = usePortal();
  const M = t().materials;
  const [links, setLinks] = useState<MaterialLink[] | null>(null), [err, setErr] = useState<string | null>(null), [busy, setBusy] = useState(false);
  const load = useCallback(() => { if (hotel) api<{ links: MaterialLink[] }>("GET", `hotel/materials?hotel=${hotel.id}`).then((d) => { setLinks(d.links); setErr(null); }).catch((e) => setErr(errorText(e))); }, [hotel]);
  useEffect(load, [load]);
  const issue = async () => {
    if (!hotel) return; setBusy(true);
    try {
      if (me.demo) {
        const r = await api<{ qr: { id: string; url: string }; url: { id: string; url: string } }>("GET", `hotel/demo-material?hotel=${hotel.id}`);
        setLinks((l) => [...(l ?? []).filter((x) => x.experience !== null), ...(["qr", "url"] as const).map((kind) => ({ id: r[kind].id, url: r[kind].url, kind, experience: null, medium: "other" }))]);
      } else { await api("POST", "hotel/materials", { hotel: hotel.id }); load(); }
    } catch (e) { setErr(errorText(e)); } finally { setBusy(false); }
  };
  const general = (links ?? []).filter((l) => !l.experience && l.medium === "other");
  const qr = general.find((l) => l.kind === "qr"), url = general.find((l) => l.kind === "url");
  return <Card title={M.allTitle} className="pt-referral-card">
    <div id="referral-link" />
    <p className="pt-note-box">{M.note}</p>
    {err && <Notice tone="bad">{err}</Notice>}
    {!links && !err ? <Loading /> : !qr ? <Button onClick={() => void issue()} disabled={busy}>{M.issue}</Button> : (
      <div className="pt-grid-2">
        <div className="pt-row" style={{ alignItems: "flex-start" }}>
          <img className="pt-qr" src={`/api/portal/hotel/qr?link=${qr.id}`} alt={M.qrAlt} />
          <div>
            <b>{M.qrPrint}</b>
            <div className="pt-row" style={{ marginTop: 6 }}>
              <a className="pt-btn pt-btn-secondary pt-btn-small" href={`/api/portal/hotel/qr?link=${qr.id}&format=svg&download=1`} download>SVG</a>
              <a className="pt-btn pt-btn-secondary pt-btn-small" href={`/api/portal/hotel/qr?link=${qr.id}&format=png`} download>PNG</a>
            </div>
            <p className="pt-small pt-muted" style={{ marginTop: 6 }}>{M.qrContent}: {qr.url}</p>
          </div>
        </div>
        <div>
          <b>{M.linkCopy}</b>
          <p><a href={url?.url} target="_blank" rel="noreferrer">{url?.url}</a></p>
          {url && <CopyLink url={url.url} />}
          <p className="pt-small pt-muted">{tx("体験ごとのリンク・QRは「体験を探す」の各体験から作成できます。", "Links and QR codes for a single experience: open it in “Experiences”.", "Enlaces y códigos QR de una sola experiencia: ábrala en «Experiencias».")}</p>
        </div>
      </div>
    )}
  </Card>;
}
