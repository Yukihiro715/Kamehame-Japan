import { PartnerPage } from "@/components/portal/shell";
import { PartnerAccount } from "@/components/portal/hotel/account";
export default function Page() {
  return (
    <PartnerPage titleKey="nav.account">
      <PartnerAccount />
    </PartnerPage>
  );
}

export const metadata = { title: "アカウント設定 | KAMEHAME JAPAN" };
