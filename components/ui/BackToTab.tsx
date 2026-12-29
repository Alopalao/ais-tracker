"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export type Tab = { href: string; label: string };
type Area = "officer" | "member";

const key = (area: Area) => `ais:last-tab:${area}`;
const pathOf = (url: string) => url.split("?")[0];

/** Called by the sidebar / tab bar whenever a tab's own page is shown (with its filters). */
export function rememberTab(area: Area, url: string) {
  try {
    sessionStorage.setItem(key(area), url);
  } catch {
    // Private mode or storage off: the back button uses its fallback.
  }
}

/**
 * "← Events": back to the first page of the last tab used, as it was left (filters included).
 * `fallback` is used when there's no history in this browser tab (e.g. a shared link).
 */
export function BackToTab({ area, tabs, fallback }: { area: Area; tabs: readonly Tab[]; fallback: string }) {
  const [href, setHref] = useState(fallback);
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = sessionStorage.getItem(key(area));
    } catch {}
    if (saved && tabs.some((t) => t.href === pathOf(saved))) setHref(saved);
  }, [area, tabs]);
  const label = tabs.find((t) => t.href === pathOf(href))?.label ?? "Back";
  return (
    <Link href={href} className="mb-2 inline-flex min-h-11 items-center gap-1 text-sm no-underline">
      <ChevronLeft aria-hidden className="size-4" /> {label}
    </Link>
  );
}
