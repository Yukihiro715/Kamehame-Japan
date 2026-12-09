import type { ReactNode } from "react";
import { PartnerChats } from "@/components/portal/hotel/chats";

export default function Layout({ children }: { children: ReactNode }) {
  return <><PartnerChats/>{children}</>;
}
