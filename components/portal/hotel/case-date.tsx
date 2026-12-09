"use client";
import { portalLang, tx } from "../i18n";
import { type ReactNode, useId, useRef, useState } from "react";
import { DayPicker } from "react-day-picker";
import { enUS, es, ja } from "react-day-picker/locale";
import { CalendarDays } from "lucide-react";
import { availableDate, earliestBookingDate, firstOpenDate, type BookingSchedule } from "@/lib/booking-schedule";
import { lastAdvanceBookingDate } from "@/lib/booking-window";
import { Button } from "../ui";

const localDate = (v: string) => new Date(v + "T12:00:00");
const dateValue = (v: Date) =>
  [
    v.getFullYear(),
    String(v.getMonth() + 1).padStart(2, "0"),
    String(v.getDate()).padStart(2, "0"),
  ].join("-");
export function CaseDate({
  label,
  values,
  onChange,
  en,
  multiple = false, schedule, exclude,
}: {
  label: ReactNode;
  values: string[];
  onChange: (v: string[]) => void;
  en: boolean;
  multiple?: boolean;
  schedule?: BookingSchedule;
  exclude?: string;
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const labelId = useId();
  const valueId = useId();
  function close() {
    setOpen(false);
    trigger.current?.focus();
  }
  // Japan's calendar date, fixed for the life of the picker (the lint forbids clock reads during render).
  const [today] = useState(() => new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10));
  const display = new Intl.DateTimeFormat(tx("ja-JP", "en-US", "es-ES"), {
    year: "numeric",
    month: "short",
    day: "numeric",
    weekday: "short",
  });
  const dates = values.map(localDate);
  const minimum = schedule ? earliestBookingDate(schedule) : today;
  const maximum = schedule?.maxAdvanceMonths ? lastAdvanceBookingDate(schedule.maxAdvanceMonths) : undefined;
  const first = schedule ? firstOpenDate(schedule, minimum) ?? minimum : minimum;
  const summary = multiple && dates.length
    ? tx(`${dates.length}日を選択中`, `${dates.length} selected`, `${dates.length} seleccionadas`)
    : dates[0] ? display.format(dates[0]) : tx("カレンダーで選択", "Choose a date", "Elegir una fecha");
  const common = {
    locale: portalLang() === "es" ? es : en ? enUS : ja,
    defaultMonth: dates[0] ?? localDate(first),
    startMonth: localDate(minimum),
    endMonth: maximum ? localDate(maximum) : undefined,
    disabled: (day: Date) => {
      const iso = dateValue(day);
      return iso === exclude || iso < minimum || (!!schedule && !availableDate(iso, schedule));
    },
    showOutsideDays: true,
    fixedWeeks: true,
    autoFocus: true,
  };
  return (
    <div className="pt-date-field">
      <span className="pt-field-l" id={labelId}>{label}</span>
      <button
        type="button"
        className="pt-btn pt-btn-secondary"
        ref={trigger}
        aria-labelledby={dates.length ? `${labelId} ${valueId}` : labelId}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <CalendarDays size={17} aria-hidden="true" />
        <span id={valueId}>
          {summary}
        </span>
      </button>
      {multiple && dates.length > 0 && <ul className="pt-selected-dates" aria-label={tx("選択した代替日", "Selected alternatives", "Fechas alternativas seleccionadas")}>
        {dates.map((date, i) => <li key={values[i]}>{display.format(date)}</li>)}
      </ul>}
      {open && (
        <div className="pt-case-calendar" role="group" aria-labelledby={labelId}>
          {multiple ? (
            <DayPicker
              {...common}
              mode="multiple"
              max={5}
              selected={dates}
              onSelect={(v) => onChange((v ?? []).map(dateValue).sort())}
            />
          ) : (
            <DayPicker
              {...common}
              mode="single"
              selected={dates[0]}
              onSelect={(v) => {
                onChange(v ? [dateValue(v)] : []);
                close();
              }}
            />
          )}
          <div className="pt-row">
            <Button kind="link" onClick={() => onChange([])}>
              {tx("選択を解除", "Clear", "Borrar")}
            </Button>
            <Button kind="secondary" onClick={close}>
              {tx("完了", "Done", "Listo")}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
