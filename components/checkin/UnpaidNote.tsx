import { CircleAlert } from "lucide-react";

/** Paid-members event, unpaid student: the check-in is saved and flagged for officers. */
export function UnpaidNote() {
  return (
    <div role="note" className="flex gap-3 rounded-card border border-amber/60 bg-amber/10 p-4 text-sm text-warn">
      <CircleAlert aria-hidden className="size-5 shrink-0" strokeWidth={1.75} />
      <p>
        <strong>This event is for paid members.</strong> We saved your check-in. Please pay your dues with an
        officer to keep access to paid-member events.
      </p>
    </div>
  );
}
