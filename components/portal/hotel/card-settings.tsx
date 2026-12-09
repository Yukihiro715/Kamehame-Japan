"use client";

import { useEffect, useState } from "react";
import { CircleCheck, CreditCard, Clock3 } from "lucide-react";
import { api, errorText } from "../client";
import { tx } from "../i18n";
import { Button, Card, Loading, Notice } from "../ui";

export function CardSettings({ site, onLoaded }: { site: string; onLoaded: (ready: boolean) => void }) {
  const [status, setStatus] = useState<{ enabled: boolean; registered: boolean; pending: boolean }>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    const returned = new URLSearchParams(window.location.search).get("card") === "returned";
    async function check(attempt = 0) {
      try {
        const data = await api<NonNullable<typeof status>>("GET", `hotel/card?hotel=${encodeURIComponent(site)}`);
        if (!active) return;
        setStatus({ ...data, pending: returned && data.pending });
        if (returned && data.pending && attempt < 8) timer = setTimeout(() => void check(attempt + 1), 1500);
      } catch (e) {
        if (active) setError(errorText(e));
      } finally {
        if (active) onLoaded(true);
      }
    }
    void check();
    return () => { active = false; clearTimeout(timer); };
  }, [site, reload, onLoaded]);

  async function setup() {
    setBusy(true);
    setError("");
    try {
      const { url } = await api<{ url: string }>("POST", "hotel/card/setup", { hotel: site });
      window.location.assign(url);
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
    }
  }

  return <Card title={tx("予約用クレジットカード", "Booking credit card", "Tarjeta de crédito para reservas")}>
    {error && <Notice tone="bad">{error}</Notice>}
    {!status ? (error ? <Button kind="secondary" onClick={() => { setError(""); setReload(reload + 1); }}>{tx("再読み込み", "Try again", "Reintentar")}</Button> : <Loading />) :
      status.enabled ? <>
        <div className="pt-card-registration">
          <span className="pt-card-state" data-state={status.pending ? "pending" : status.registered ? "registered" : "missing"} role="status">
            {status.pending ? <Clock3 size={18} aria-hidden="true"/> : status.registered ? <CircleCheck size={18} aria-hidden="true"/> : <CreditCard size={18} aria-hidden="true"/>}
            {status.pending ? tx("登録を確認中", "Checking registration", "Comprobando el registro") : status.registered
              ? tx("カード登録済み", "Card registered", "Tarjeta registrada")
              : tx("カード未登録", "No card registered", "Sin tarjeta registrada")}
          </span>
          <Button small={status.registered} kind={status.registered ? "secondary" : "primary"} disabled={busy} onClick={setup}>{status.registered
            ? tx("登録カードを変更", "Replace card", "Cambiar tarjeta")
            : tx("カードを登録", "Register card", "Registrar tarjeta")}</Button>
        </div>
        <p className="pt-small pt-muted">{tx("カード情報はStripeの画面で登録します。登録変更は以後の仮予約に適用されます。", "Enter your card details on Stripe. Changes apply to future provisional bookings.", "Introduzca los datos de su tarjeta en Stripe. Los cambios se aplican a futuras reservas provisionales.")}</p>
      </> : <p className="pt-muted">{tx("カード登録は準備中です。", "Card registration is being set up.", "El registro de tarjetas está en preparación.")}</p>}
  </Card>;
}
