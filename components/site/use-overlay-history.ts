"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";

// Push once per screen, never per slide. Keep the router's state and URL intact.
export function useOverlayHistory<T>() {
  const id = useId();
  const [view, setView] = useState<T | null>(null);
  const closing = useRef(false);
  const activeUrl = useRef<string | null>(null);

  useEffect(() => {
    function restore() {
      closing.current = false;
      const entry = history.state?.khOverlay;
      const owned = entry?.id === id && entry.url === location.href;
      activeUrl.current = owned ? location.href : null;
      setView(owned ? entry.view : null);
    }
    restore();
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, [id]);

  const show = useCallback((view: T, replace = false) => {
    if (closing.current) return;
    const url = location.href;
    const state = { ...history.state, khOverlay: { id, url, view } };
    if (replace) {
      if (history.state?.khOverlay?.id !== id || activeUrl.current !== url) return;
      history.replaceState(state, "");
    } else {
      history.pushState(state, "");
    }
    activeUrl.current = url;
    setView(view);
  }, [id]);

  const close = useCallback(() => {
    if (closing.current) return;
    if (history.state?.khOverlay?.id === id && activeUrl.current === location.href) {
      closing.current = true;
      history.back();
    } else {
      setView(null);
    }
  }, [id]);

  return { view, show, close };
}
