"use client";

import { useEffect, useMemo, useState } from "react";
import { useStoredValue, writeKey } from "../daily/progress";
import { FEED_URL, FEED_MAX_LENGTH, readFeed } from "./research-feed";
import type { Dataset } from "./evidence";

const CACHE = "war-room:june-2027:v1:public-feed";
export function useResearchFeed(base: Dataset) {
  const cached = useStoredValue(CACHE);
  const feed = useMemo(() => {
    try { return cached ? readFeed(cached, base) : null; } catch { return null; }
  }, [cached, base]);
  const [status, setStatus] = useState<"loading" | "ready" | "offline">("loading");
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    let disposed = false;
    const timer = window.setTimeout(() => controller.abort(), 12000);
    fetch(FEED_URL, { cache: "no-store", credentials: "omit", signal: controller.signal })
      .then(async response => {
        if (!response.ok || Number(response.headers.get("content-length")) > FEED_MAX_LENGTH) throw new Error("Feed unavailable");
        const next = readFeed(await response.text(), base);
        if (!disposed) { writeKey(CACHE, JSON.stringify(next)); setStatus("ready"); }
      })
      .catch(() => { if (!disposed) setStatus("offline"); })
      .finally(() => window.clearTimeout(timer));
    return () => { disposed = true; controller.abort(); window.clearTimeout(timer); };
  }, [base, revision]);
  const refresh = () => { setStatus("loading"); setRevision(n => n + 1); };
  return { feed, status, refresh };
}
