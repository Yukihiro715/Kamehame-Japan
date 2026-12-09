import { PartnerPage } from "@/components/portal/shell";
import { HotelCases } from "@/components/portal/hotel/cases";
export default function Page() { return <PartnerPage titleKey="nav.cases"><HotelCases /></PartnerPage>; }

export const metadata = { title: "予約・案件管理 | KAMEHAME JAPAN" };
