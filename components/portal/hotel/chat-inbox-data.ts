"use client";

import { useEffect, useState } from "react";
import { api, errorText } from "../client";

export interface ChatSummary {
  id: string; ref: string; guest: string; title: string; titleEn: string;
  author: string; authorName: string | null; preview: string; attachment: string | null; sentAt: string; unread: boolean; unreadCount: number; waiting: boolean;
}
export type InboxPage = { rows: ChatSummary[]; counts?: Record<string,number>; total: number };
export const chatPath = (id: string) => `/partner/chats/${encodeURIComponent(id)}/`;

export function useInboxPage(site: string, unread: boolean, limit: number, offset = 0, search = "", waiting = false) {
  const path = `hotel/chats?hotel=${encodeURIComponent(site)}&unread=${unread ? 1 : 0}&limit=${limit}&offset=${offset}&search=${encodeURIComponent(search)}&waiting=${waiting ? 1 : 0}`;
  return usePortalFeed<InboxPage>(path);
}

export function usePortalFeed<T>(path: string) {
  const [result, setResult] = useState<{ path: string; data?: T; error?: string }>();
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    let sequence = 0;
    async function refresh() {
      if (document.hidden) return;
      const request = ++sequence;
      try {
        const data = await api<T>("GET", path);
        if (request === sequence) setResult({ path, data });
      } catch (e) {
        if (request === sequence) setResult({ path, error: errorText(e) });
      }
    }
    void refresh();
    const timer = window.setInterval(refresh, 20000);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("partner-chat-updated", refresh);
    return () => {
      sequence++;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("partner-chat-updated", refresh);
    };
  }, [path, revision]);
  return { ...(result?.path === path ? result : {}), retry: () => setRevision(v => v + 1) };
}
