import { PartnerPage } from "@/components/portal/shell";
import { HotelReservations } from "@/components/portal/hotel/reservations";
export default function Page() { return <PartnerPage titleKey="nav.reservations"><HotelReservations /></PartnerPage>; }

export const metadata = { title: "予約実績・コミッション | KAMEHAME JAPAN" };
