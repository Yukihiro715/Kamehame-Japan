import { PortalShell } from "@/components/portal/shell";
import { LoginIdentity } from "@/components/portal/login-identity";

export default function Page() {
  return <>
    <PortalShell kind="hotel"><p /></PortalShell>
    <LoginIdentity kind="hotel" />
  </>;
}
