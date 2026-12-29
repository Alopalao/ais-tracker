import { LoaderCircle } from "lucide-react";

/**
 * Shown the moment a link is tapped, while the server builds the next page.
 * Next.js prefetches it with the layout, so it needs no round trip of its own.
 */
export function PageLoading() {
  return (
    <div role="status" aria-live="polite" className="animate-[fade-in_150ms_ease-out]">
      <p className="mb-5 flex items-center gap-2 text-sm font-medium text-muted">
        <LoaderCircle aria-hidden className="size-4 motion-safe:animate-spin" strokeWidth={2} />
        Loading…
      </p>
      <div aria-hidden className="space-y-3 motion-safe:animate-pulse">
        <div className="h-7 w-1/3 rounded-md bg-line" />
        <div className="h-24 rounded-card bg-line/70" />
        <div className="h-40 rounded-card bg-line/70" />
      </div>
    </div>
  );
}
