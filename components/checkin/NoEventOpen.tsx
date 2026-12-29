import { Clock } from "lucide-react";
import Link from "next/link";
import type { PublicEvent } from "@/lib/types";
import { fmtDateTime } from "@/lib/format";
import { FirstTimeForm } from "./FirstTimeForm";
import { UpNextCard } from "./UpNextCard";

/** Tapped outside event hours. Someone not signed in can still register here. */
export function NoEventOpen({ next, signedIn }: { next: PublicEvent | null; signedIn: boolean }) {
  return (
    <div className="space-y-4">
      <section className="rounded-card border border-line bg-white p-6 text-center">
        <Clock aria-hidden className="mx-auto size-12 text-muted" strokeWidth={1.5} />
        <h1 className="mt-3 text-xl font-semibold">No event is open right now</h1>
        {next ? (
          <p className="mt-1 text-sm text-muted">Check-in for the next event opens {fmtDateTime(next.checkin_opens_at)}.</p>
        ) : (
          <p className="mt-1 text-sm text-muted">Nothing is scheduled yet.</p>
        )}
      </section>
      {next && <UpNextCard event={next} heading="Next event" linkToEvent={signedIn} />}
      {signedIn ? (
        <p className="text-center text-sm"><Link href="/">Go to my page</Link></p>
      ) : (
        <FirstTimeForm mode="register" />
      )}
    </div>
  );
}
