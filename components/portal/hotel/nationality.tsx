"use client";
import { tx } from "../i18n";
import { DIAL_COUNTRIES } from "@/lib/phone";

export function Nationality({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
  en: boolean;
}) {
  const locale = tx("ja", "en", "es"),
    regions = new Intl.DisplayNames([locale], { type: "region" });
  const options = Array.from(new Set(DIAL_COUNTRIES.map((c) => c.iso)))
    .map((code) => [code, regions.of(code) ?? code])
    .sort((a, b) => a[1].localeCompare(b[1], locale));
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">{tx("国籍を選択", "Select nationality", "Seleccione la nacionalidad")}</option>
      {value && !options.some(([code]) => code === value) && (
        <option value={value}>{value}</option>
      )}
      {options.map(([code, name]) => (
        <option key={code} value={code}>
          {name}
        </option>
      ))}
    </select>
  );
}
