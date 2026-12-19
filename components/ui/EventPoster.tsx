import { CalendarDays } from "lucide-react";

/** Poster image across the top of a card, or a plain navy panel when there is none. */
export function EventPoster({ url, title, type, className = "h-40" }: { url: string | null; title: string; type: string; className?: string }) {
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element -- Supabase Storage URL, no image optimizer configured
    return <img src={url} alt={`Poster for ${title}`} className={`w-full object-cover ${className}`} />;
  }
  return (
    <div className={`flex w-full flex-col justify-end bg-navy p-4 text-white ${className}`}>
      <CalendarDays aria-hidden className="mb-auto size-6 opacity-70" strokeWidth={1.75} />
      <span className="text-xs font-medium uppercase tracking-wide text-white/70">{type}</span>
    </div>
  );
}
