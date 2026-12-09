import { OpsReservations } from "@/components/portal/ops/reservations";
export default async function Page({ searchParams }: { searchParams: Promise<{ hotel?: string | string[] }> }) {
  const { hotel } = await searchParams;
  return <OpsReservations initialHotel={typeof hotel === "string" ? hotel : ""} />;
}
