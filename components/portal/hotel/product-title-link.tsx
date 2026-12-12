import { ExternalLink } from "lucide-react";

export function ProductTitleLink({ href, title }: { href: string; title: string }) {
  // Keep the external-link icon with the last word, including titles without spaces.
  const end = title.match(/(?:[A-Za-z0-9]+|[^\s])[)）!！。]*$/u)?.[0] ?? "";
  return <a href={href} className="pt-product-title-link" title={title} target="_blank" rel="noopener noreferrer">
    {title.slice(0, title.length - end.length)}<span className="pt-title-end">{end}<ExternalLink size={14} aria-hidden="true"/></span>
  </a>;
}
