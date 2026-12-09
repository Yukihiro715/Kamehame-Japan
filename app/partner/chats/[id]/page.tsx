import { PartnerChats } from "@/components/portal/hotel/chats";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PartnerChats key={id} caseId={id} />;
}
