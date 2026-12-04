"use client";
import { tx } from "../i18n";
import { OfficialBrochures } from "./official-brochures";
import { usePortal } from "../shell";
import { Notice } from "../ui";

/** Brochures: the KAMEHAME JAPAN official brochures only. Experience-specific
 *  links, QR codes and agency PDFs are made from the experience catalogue. */
export function PartnerTools() {
  const { hotel, me, lang } = usePortal();
  const en = lang !== "ja";
  if (!hotel) return null;
  if (!hotel.features?.refer) return <Notice>{tx("紹介リンクの機能が有効になると、紹介QR付きのパンフレットを作成できます。", "Brochures with a referral QR are available once referral links are enabled for your site.", "Los folletos con QR de recomendación estarán disponibles cuando se habiliten los enlaces de recomendación para su sitio.")}</Notice>;
  return <>
    <p className="pt-page-description">{tx("KAMEHAME JAPAN公式パンフレットを、貴サイト専用の紹介QR付きで作成・ダウンロードできます。体験ごとの紹介リンクや自社名義のPDFは「体験を探す」の各体験から作成してください。", "Create and download KAMEHAME JAPAN's official brochures with your site's referral QR. For a single experience's referral link or a PDF in your own company's name, open the experience in “Experiences”.", "Cree y descargue los folletos oficiales de KAMEHAME JAPAN con el QR de recomendación de su sitio. Para el enlace de recomendación de una sola experiencia o un PDF a nombre de su empresa, abra la experiencia en «Experiencias».")}</p>
    <OfficialBrochures key={hotel.id} hotelId={hotel.id} en={en} demo={me.demo === true} onIssued={() => {}} />
  </>;
}
