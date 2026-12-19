import { UserRound } from "lucide-react";

/** Presenter photo and name (presenters only; there are no student photos). */
export function PresenterRow({ name, photoUrl }: { name: string; photoUrl: string | null }) {
  return (
    <div className="flex items-center gap-3">
      {photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- Supabase Storage URL
        <img src={photoUrl} alt="" className="size-12 rounded-full border border-line object-cover" />
      ) : (
        <span className="flex size-12 items-center justify-center rounded-full bg-bg text-muted">
          <UserRound aria-hidden className="size-6" strokeWidth={1.75} />
        </span>
      )}
      <div>
        <p className="text-xs uppercase tracking-wide text-muted">Presenter</p>
        <p className="font-medium">{name}</p>
      </div>
    </div>
  );
}
