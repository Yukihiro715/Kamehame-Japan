import "@/components/suppliers/business.css";
import type { Metadata } from "next";
import SupplierLandingPage from "@/components/suppliers/page";

export const metadata: Metadata = {
  title: "体験施設・飲食店の無料掲載とSNSマッチング｜KAMEHAME JAPAN",
  description: "日本語で登録し、多言語の予約ページと記事を無料で掲載。外国人クリエイターとのSNSマッチングで訪日旅行者への発信も支援します。",
  alternates: { canonical: "https://kamehame-japan.com/business/" },
  twitter: { card: "summary_large_image", images: ["https://kamehame-japan.com/og/business-share-02.jpg"] },
  openGraph: {
    title: "体験施設・飲食店の無料掲載とSNSマッチング｜KAMEHAME JAPAN",
    description: "日本語で登録し、多言語の予約ページと記事を無料で掲載。外国人クリエイターとのSNSマッチングで訪日旅行者への発信も支援します。",
    url: "https://kamehame-japan.com/business/", locale: "ja_JP",
    images: [{ url: "https://kamehame-japan.com/og/business-share-02.jpg", width: 1200, height: 630, alt: "KAMEHAME JAPAN｜その体験が、日本を旅する理由になる。" }],
  },
};

export default function Page() { return <SupplierLandingPage />; }
