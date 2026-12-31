"use client";
import "./email-recovery.css";

import { useId, useRef, useState } from "react";
import { suggestedEmail } from "@/lib/email-typo";
import type { Lang } from "@/lib/i18n";

/** Email field with two kinds of completion: the browser's own contact
 *  autofill (type, name, autocomplete and inputmode are all set for it) and,
 *  once an "@" is typed, a short list of common mail domains to tap. The
 *  list never blocks typing an address it does not know. */

const COMMON = ["gmail.com", "icloud.com", "yahoo.com", "outlook.com", "hotmail.com", "me.com", "live.com", "aol.com", "msn.com", "proton.me", "protonmail.com"];
const BY_LANG: Record<Lang, string[]> = {
  en: ["gmail.com", "icloud.com", "yahoo.com", "outlook.com", "hotmail.com", "hotmail.co.uk", "yahoo.co.uk", "btinternet.com", "yahoo.com.au", "bigpond.com"],
  ko: ["gmail.com", "icloud.com", "yahoo.com", "outlook.com", "hotmail.com", "hotmail.co.uk", "yahoo.co.uk", "btinternet.com", "yahoo.com.au", "bigpond.com"],
  es: ["gmail.com", "hotmail.com", "hotmail.es", "yahoo.es", "outlook.com", "outlook.es", "icloud.com", "telefonica.net"],
  ja: ["gmail.com", "icloud.com", "yahoo.co.jp", "outlook.jp", "outlook.com", "hotmail.co.jp", "docomo.ne.jp", "ezweb.ne.jp", "softbank.ne.jp"],
  fr: ["gmail.com", "orange.fr", "hotmail.fr", "outlook.fr", "icloud.com", "free.fr", "wanadoo.fr", "laposte.net", "sfr.fr", "yahoo.fr"],
  "zh-tw": ["gmail.com", "yahoo.com.tw", "hotmail.com", "outlook.com", "icloud.com", "hinet.net", "msa.hinet.net", "pchome.com.tw"],
};

function suggestionsFor(value: string, lang: Lang): string[] {
  const at = value.indexOf("@");
  if (at < 1) return [];
  const local = value.slice(0, at);
  const typed = value.slice(at + 1).toLowerCase();
  if (typed.includes("@")) return [];
  const ordered = [...new Set([...BY_LANG[lang], ...COMMON])];
  return ordered
    .filter((d) => d.startsWith(typed) && d !== typed)
    .slice(0, 5)
    .map((d) => `${local}@${d}`);
}

export function EmailInput({ golf = false, lang, name = "email", required, maxLength = 200, initial = "", onValue }: { golf?: boolean; lang: Lang; name?: string; required?: boolean; maxLength?: number; initial?: string; onValue?: (email: string) => void }) {
  const [value, setValue] = useState(initial);
  const suggestion = suggestedEmail(value);
  const update = (v: string) => { setValue(v); onValue?.(v); };
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const listId = useId();
  const input = useRef<HTMLInputElement>(null);

  const tapping = useRef<number | null>(null);
  const items = open && !suggestion ? suggestionsFor(value, lang) : [];
  const apply = (v: string) => { update(v); setOpen(false); setActive(-1); input.current?.focus(); };

  return (
    <div className="email-field">
      <input
        ref={input} name={name} type="email" pattern={golf ? String.raw`.+@.+\..+` : undefined} required={required} maxLength={maxLength}
        autoComplete="email" inputMode="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} enterKeyHint="next"
        value={value}
        aria-controls={items.length ? listId : undefined} aria-expanded={items.length > 0}
        onChange={(e) => {
          const typed = e.target.value;
          // Full-width punctuation is common with mobile CJK keyboards.
          update(golf ? typed.replace(/＠/g, "@").replace(/[。．]/g, ".").trim() : typed);
          setOpen(true);
          setActive(-1);
        }}
        onBlur={() => { if (tapping.current === null) setOpen(false); }}
        onKeyDown={(e) => {
          if (!items.length) return;
          if (e.key === "ArrowDown") { e.preventDefault(); setActive((i) => (i + 1) % items.length); }
          else if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => (i <= 0 ? items.length - 1 : i - 1)); }
          else if (e.key === "Enter" && active >= 0) { e.preventDefault(); apply(items[active]); }
          else if (e.key === "Escape") { setOpen(false); setActive(-1); }
          else if (e.key === "Tab") setOpen(false);
        }}
      />
      {suggestion && suggestion.length <= maxLength && (
        <button type="button" className="email-fix" onClick={() => apply(suggestion)}>
          {{ en: "Did you mean",
  ko: "Did you mean", ja: "こちらに修正しますか", es: "¿Quisiste decir", fr: "Vouliez-vous dire", "zh-tw": "您是指" }[lang]} {suggestion}?
        </button>
      )}
      {items.length > 0 && (
        <ul className="email-suggest" id={listId} role="listbox">
          {items.map((v, i) => (
            <li key={v} role="option" aria-selected={i === active}>
              <button
                type="button"
                className={i === active ? "active" : ""}
                onPointerDown={(e) => {
                  if (!e.isPrimary || e.button !== 0) return;
                  e.preventDefault();
                  // iOS may blur the input before dispatching a synthetic click.
                  if (e.pointerType === "touch") tapping.current = e.pointerId;
                }}
                onPointerCancel={() => {
                  tapping.current = null;
                  if (document.activeElement !== input.current) setOpen(false);
                }}
                onPointerUp={(e) => {
                  if (tapping.current !== e.pointerId) return;
                  tapping.current = null;
                  const target = document.elementFromPoint(e.clientX, e.clientY);
                  if (e.currentTarget.contains(target)) apply(v);
                  else setOpen(false);
                }}
                onClick={(e) => { e.preventDefault(); apply(v); }}
              >{v}</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
