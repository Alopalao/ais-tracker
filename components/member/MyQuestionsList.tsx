import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { fmtDate } from "@/lib/format";
import type { MyQuestion } from "@/lib/data/questions";

/** Every question the member sent; tapping one opens its event. */
export function MyQuestionsList({ questions }: { questions: MyQuestion[] }) {
  return (
    <ul className="space-y-3">
      {questions.map((q) => (
        <li key={q.id}>
          <Link href={`/events/${q.event_id}`} className="flex items-center gap-3 rounded-card border border-line bg-white p-4 text-ink no-underline hover:border-navy/40">
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-semibold text-navy">{q.event_title}</span>
              <span className="mt-1 block whitespace-pre-wrap text-sm">{q.body}</span>
              <span className="mt-1 block text-xs text-muted">Sent {fmtDate(q.created_at)}</span>
            </span>
            <ChevronRight aria-hidden className="size-5 shrink-0 text-muted" strokeWidth={1.75} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
