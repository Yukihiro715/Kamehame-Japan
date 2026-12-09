"use client";
import { useState } from "react";
import { CalendarDays } from "lucide-react";
import { CaseDate } from "./case-date";
import { Button, Field, Notice, ReasonAction } from "../ui";
import { api, errorText } from "../client";
import { t, tx } from "../i18n";
import type { CaseDetail } from "../case-common";
import { usePortal } from "../shell";
export function ChatCaseActions({d, reload}: {d: CaseDetail; reload: () => Promise<void>}) {
  const {me, lang} = usePortal();
  const en = lang !== "ja", c = d.case, id = c.id;
  const closed = ["cancelled","unavailable"].includes(c.displayStatus);
  const open = !closed && !["paid","confirmed","performed"].includes(c.displayStatus);
  const K = t().cases, C = t().common;
  const [feedback,setFeedback] = useState(""), [error,setError] = useState("");
  async function run(action: () => Promise<unknown>, message: string) {
    setError(""); setFeedback("");
    try { await action(); setFeedback(message); await reload(); } catch (e) { setError(errorText(e)); }
  }
  const [newDate, setNewDate] = useState<string[]>([]),
    [reason, setReason] = useState(""),
    [changing, setChanging] = useState(false),
    [sending, setSending] = useState(false);
  const closeDateChange = () => { setChanging(false); setNewDate([]); setReason(""); };
  return <section className="pt-booking-detail pt-chat-case-actions">
      <div className="pt-case-tools">
        {!me.demo && !closed && c.displayStatus !== "performed" && <Button kind="secondary" small onClick={() => changing ? closeDateChange() : setChanging(true)}><CalendarDays size={15} aria-hidden="true"/>{tx("日程変更を依頼", "Request date change", "Solicitar cambio de fecha")}</Button>}
        {open && !me.demo && (
            <ReasonAction
              label={K.withdraw}
              kind="danger"
              confirmLabel={K.withdrawConfirm}
              placeholder={K.withdrawPh}
              onConfirm={(reason) =>
                run(
                  () => api("POST", `hotel/cases/${id}/cancel`, { reason }),
                  K.withdrawn,
                )
              }
            />
        )}
      </div>
      {changing && (
        <form
          className="pt-request-form pt-change-dates"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!newDate[0] || sending) return;
            setSending(true);
            await run(
              async () => {
                await api("POST", `hotel/cases/${id}/message`, {
                  body:
                    (tx("日程変更希望：", "Date change request: ", "Solicitud de cambio de fecha: ")) +
                    newDate[0] +
                    (reason ? "\n" + reason : ""),
                });
                closeDateChange();
              },
              tx("日程変更の依頼を送りました。", "Date change request sent.", "Solicitud de cambio de fecha enviada."),
            );
            setSending(false);
          }}
        >
          <CaseDate
            schedule={d.schedule}
            en={en}
            label={
              tx("変更希望日（必須）", "Preferred new date (required)", "Nueva fecha preferida (obligatorio)")
            }
            values={newDate}
            onChange={setNewDate}
          />
          <Field
            label={tx("希望時間・補足（任意）", "Details (optional)", "Detalles (opcional)")}
          >
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={1500}
            />
          </Field>
          <div className="pt-row">
            <Button type="submit" disabled={!newDate.length || sending}>
              {tx("変更を依頼する", "Send request", "Enviar solicitud")}
            </Button>
            <Button kind="link" onClick={closeDateChange}>
              {C.cancel}
            </Button>
          </div>
        </form>
      )}
    {feedback && <Notice tone="ok">{feedback}</Notice>}{error && <Notice tone="bad">{error}</Notice>}
  </section>;
}
