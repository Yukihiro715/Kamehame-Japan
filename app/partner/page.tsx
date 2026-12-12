import { PartnerPage } from "@/components/portal/shell";
import { HotelDashboard } from "@/components/portal/hotel/dashboard";
export default function Page() { return <PartnerPage titleKey="nav.dashboard"><HotelDashboard /></PartnerPage>; }

export const metadata = { title: "サマリー · パートナー向け管理画面 | KAMEHAME JAPAN" };
