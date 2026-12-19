import { CircleCheck } from "lucide-react";
import { Chip } from "@/components/ui/Chip";
import { LinkButton } from "@/components/ui/Button";
import { fmtRange, firstName, plural } from "@/lib/format";
import type { CheckInResult, PublicEvent } from "@/lib/types";
import { UnpaidNote } from "./UnpaidNote";
import { UpNextCard } from "./UpNextCard";

type Props = { studentName: string; event: PublicEvent; result: CheckInResult; totalPoints: number; next: PublicEvent | null };

/** Success screen after a tap, or "You're already checked in" on a second tap. */
export function CheckInSuccess({ studentName, event, result, totalPoints, next }: Props) {
  const already = result.status === "already";
  return (
    <div className="space-y-4">
      <section className="rounded-card border border-line bg-white p-6 text-center">
        <CircleCheck aria-hidden className="mx-auto size-16 text-success" strokeWidth={1.5} />
        <h1 className="mt-3 text-2xl font-semibold">
          {already ? "You're already checked in" : `You're in, ${firstName(studentName)}`}
        </h1>
        <p className="mt-2 font-medium">{event.title}</p>
        <p className="text-sm text-muted">{fmtRange(event.starts_at, event.ends_at)}</p>
        <div className="mt-4">
          <Chip tone="amber">
            {already ? "" : "+"}{plural(result.points, "point")} · {totalPoints} total
          </Chip>
        </div>
      </section>

      {result.unpaid_flag && <UnpaidNote />}
      {next && <UpNextCard event={next} />}
      <LinkButton href="/" full>Go to my page</LinkButton>
    </div>
  );
}
