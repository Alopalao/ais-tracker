import { fmtDate } from "@/lib/format";
import type { MemberQuestion } from "@/lib/types";

/** Everyone's questions for an event, without names: "You" or "A member". */
export function QuestionList({ questions }: { questions: MemberQuestion[] }) {
  if (questions.length === 0) return <p className="text-sm text-muted">No questions yet. Be the first.</p>;
  return (
    <ul className="divide-y divide-line">
      {questions.map((q) => (
        <li key={q.id} className="py-3">
          <p className="mb-1 text-xs text-muted">
            <span className={q.is_mine ? "font-semibold text-navy" : "font-medium"}>{q.is_mine ? "You" : "A member"}</span>
            {" · "}{fmtDate(q.created_at)}
          </p>
          <p className="whitespace-pre-wrap text-sm">{q.body}</p>
        </li>
      ))}
    </ul>
  );
}
