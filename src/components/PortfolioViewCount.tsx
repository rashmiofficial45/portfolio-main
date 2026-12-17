"use client";

import { Eye } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const numberFormatter = new Intl.NumberFormat("en");
const visitorStorageKey = "portfolio-visitor";
const recordedStorageKey = "portfolio-visitor-recorded";

function getVisitorId() {
  const storedId = localStorage.getItem(visitorStorageKey);
  if (storedId) return storedId;

  const visitorId = crypto.randomUUID();
  localStorage.setItem(visitorStorageKey, visitorId);
  return visitorId;
}

async function loadViewCount() {
  let visitorId: string | undefined;
  try {
    visitorId = navigator.locks
      ? await navigator.locks.request(visitorStorageKey, getVisitorId)
      : getVisitorId();

    if (localStorage.getItem(recordedStorageKey) === visitorId) {
      visitorId = undefined;
    }
  } catch {
    visitorId = undefined;
  }

  const response = await fetch("/api/views", visitorId ? {
    method: "POST",
    headers: { "Idempotency-Key": visitorId },
    keepalive: true,
  } : undefined);
  if (!response.ok) throw new Error("View count unavailable");
  const { views } = await response.json() as { views: number };

  if (visitorId) {
    try {
      localStorage.setItem(recordedStorageKey, visitorId);
    } catch {
      // The server can deduplicate the next visit if storage is blocked.
    }
  }
  return views;
}

export default function PortfolioViewCount() {
  const request = useRef<Promise<number> | null>(null);
  const [views, setViews] = useState<number | null>(null);

  useEffect(() => {
    let mounted = true;
    request.current ??= loadViewCount();
    request.current.then(total => {
      if (mounted) setViews(total);
    }).catch(() => undefined);
    return () => { mounted = false; };
  }, []);

  return (
    <span className="portfolio-views" role="status">
      <Eye size={14} aria-hidden="true" />
      {views === null ? "—" : `${numberFormatter.format(views)} ${views === 1 ? "view" : "views"}`}
    </span>
  );
}
