import { deleteEvent } from "@/lib/actions/events";
import { ConfirmDelete, DangerZone } from "@/components/ui/ConfirmDelete";
import { plural } from "@/lib/format";
import type { EventDeleteImpact } from "@/lib/data/events";

/**
 * Bottom of Edit event. No check-ins yet: a normal delete.
 * With check-ins: explains why not, and admins get "Force delete", which shows what will be lost.
 */
export function DeleteEvent({ eventId, title, impact, canForce }: {
  eventId: string; title: string; impact: EventDeleteImpact; canForce: boolean;
}) {
  const questions = impact.questions > 0 ? plural(impact.questions, "member question") : "";

  if (impact.checkIns === 0) {
    return (
      <DangerZone title="Delete event">
        <p className="text-sm text-muted">Nobody has checked in yet, so it can be deleted. Members stop seeing it right away.</p>
        <ConfirmDelete action={deleteEvent} fields={{ event_id: eventId }} buttonLabel="Delete event" title={`Delete “${title}”?`}>
          <p>The event is removed from the calendar for everyone{questions && `, along with its ${questions}`}. This can't be undone.</p>
        </ConfirmDelete>
      </DangerZone>
    );
  }

  return (
    <DangerZone title="Delete event">
      <p className="text-sm text-muted">
        This event can't be deleted: {plural(impact.checkIns, "person has", "people have")} checked in, and they would lose the
        points they earned. To fix a mistake, change the event above instead.
      </p>
      {canForce ? (
        <ConfirmDelete
          action={deleteEvent}
          fields={{ event_id: eventId, force: "true" }}
          buttonLabel="Force delete"
          title={`Force delete “${title}”?`}
          confirmLabel="Force delete for good"
        >
          <p>This also deletes, for good:</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>{plural(impact.checkIns, "check-in")}: attendees' histories lose this event</li>
            <li>{plural(impact.points, "point")} earned at it, taken from their totals</li>
            {questions && <li>{questions}</li>}
          </ul>
          <p>Attendance numbers on the dashboard go down. This can't be undone.</p>
        </ConfirmDelete>
      ) : (
        <p className="text-sm text-muted">Only an admin can force-delete it.</p>
      )}
    </DangerZone>
  );
}
