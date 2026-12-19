import { fmtDateTime } from "@/lib/format";
import type { OfficerQuestion } from "@/lib/types";
import { ForwardToggle } from "./ForwardToggle";

/** Member questions with full names (officers only) and the Mark forwarded toggle. */
export function OfficerQuestionList({ questions, canForward }: { questions: OfficerQuestion[]; canForward: boolean }) {
  if (questions.length === 0) return <p className="text-sm text-muted">No questions yet.</p>;
  return (
    <ul className="divide-y divide-line">
      {questions.map((q) => (
        <li key={q.id} className="flex flex-col gap-3 py-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs text-muted"><span className="font-semibold text-ink">{q.student_name}</span> · {fmtDateTime(q.created_at)}</p>
            <p className="mt-1 whitespace-pre-wrap text-sm">{q.body}</p>
          </div>
          <ForwardToggle questionId={q.id} forwarded={q.forwarded} canEdit={canForward} />
        </li>
      ))}
    </ul>
  );
}
