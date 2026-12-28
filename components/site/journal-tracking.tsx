"use client";

import { useEffect, useRef } from "react";

// Use the existing consent-aware Google tag. A click is neither a view nor a lead.
export function JournalTracking({slug, lang, products}: {
  slug: string; lang: string; products: string[];
}) {
  const marker = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const article = marker.current?.closest("article");
    if (!article) return;
    const paths = new Set(products);
    const record = (event: MouseEvent) => {
      if (event.type === "auxclick" && event.button !== 1) return;
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (!link || link.origin !== location.origin) return;
      const path = link.pathname.replace(/\/$/, "");
      if (!paths.has(path)) return;
      const position = link.closest("[data-journal-slot]")?.getAttribute("data-journal-slot")
        ?? (link.closest("table") ? "table" : link.closest(".article-booking,.prose-closing") ? "end" : "body");
      const tag = (window as Window & {gtag?: (...args: unknown[]) => void}).gtag;
      tag?.("event", "journal_experience_click", {
        send_to: "G-5PQXBXVZWE",
        article_slug: slug, article_language: lang,
        experience_slug: path.split("/").pop(), link_position: position,
        link_url: link.origin + path + "/",
      });
    };
    article.addEventListener("click", record, true);
    article.addEventListener("auxclick", record, true);
    return () => {
      article.removeEventListener("click", record, true);
      article.removeEventListener("auxclick", record, true);
    };
  }, [slug,lang,products]);
  return <span ref={marker} hidden />;
}
