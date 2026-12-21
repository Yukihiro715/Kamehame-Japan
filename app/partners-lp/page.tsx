import "@/components/suppliers/business.css";
import type { Metadata } from "next";
import SupplierLandingPage from "@/components/suppliers/page";

export const metadata: Metadata = {
  title: "飲食店・体験施設の無料掲載とSNSマッチング｜KAMEHAME JAPAN",
  description: "日本語で登録し、多言語の予約ページと記事を無料で掲載。外国人クリエイターとのSNSマッチングで訪日旅行者への発信も支援します。",
  alternates: { canonical: "https://www.kamehame-japan.com/partners-lp/" },
  openGraph: {
    title: "飲食店・体験施設の無料掲載とSNSマッチング｜KAMEHAME JAPAN",
    description: "日本語で登録し、多言語の予約ページと記事を無料で掲載。外国人クリエイターとのSNSマッチングで訪日旅行者への発信も支援します。",
    url: "https://www.kamehame-japan.com/partners-lp/", locale: "ja_JP",
    images: [{ url: "/images/suppliers/tea-yotsuya-guests.jpg", alt: "茶道を楽しむ訪日旅行者" }],
  },
};

export default function Page() { return <SupplierLandingPage />; }
