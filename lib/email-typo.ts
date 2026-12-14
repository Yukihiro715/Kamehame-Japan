// Restrict suggestions to common misspellings, never rewrite a domain silently.
const domains = new Map([
  ["gmial.com", "gmail.com"], ["gmai.com", "gmail.com"], ["gmal.com", "gmail.com"],
  ["gamil.com", "gmail.com"], ["gmail.con", "gmail.com"], ["gmail.co", "gmail.com"],
  ["gmail.cmo", "gmail.com"], ["gmail.cm", "gmail.com"], ["gmailcom", "gmail.com"],
  ["yaho.com", "yahoo.com"], ["yahoo.con", "yahoo.com"], ["yahoo.co.jo", "yahoo.co.jp"],
  ["hotmial.com", "hotmail.com"], ["hotmai.com", "hotmail.com"], ["hotmail.con", "hotmail.com"],
  ["outlok.com", "outlook.com"], ["outlook.con", "outlook.com"],
  ["iclod.com", "icloud.com"], ["icloud.con", "icloud.com"], ["icould.com", "icloud.com"],
]);

export function suggestedEmail(value: string) {
  const parts = value.trim().split("@");
  if (parts.length !== 2 || !parts[0] || /\s/.test(parts[0])) return;
  const domain = domains.get(parts[1].toLowerCase());
  if (domain) return parts[0] + "@" + domain;
}
