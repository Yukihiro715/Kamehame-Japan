import { HotelCaseDetail } from "@/components/portal/hotel/case-detail";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <HotelCaseDetail key={id} id={id} />;
}

export const metadata = { title: "予約・案件詳細 | KAMEHAME JAPAN" };
