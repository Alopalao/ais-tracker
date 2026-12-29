import { removeStudent } from "@/lib/actions/students";
import { ConfirmDelete, DangerZone } from "@/components/ui/ConfirmDelete";

/** Admins only: remove a student after typing DELETE. */
export function RemoveStudent({ studentId, name }: { studentId: string; name: string }) {
  return (
    <DangerZone title="Remove student">
      <p className="text-sm text-muted">Deletes {name} and everything recorded for them. This can't be undone.</p>
      <ConfirmDelete
        action={removeStudent}
        fields={{ student_id: studentId }}
        buttonLabel="Remove student"
        title={`Remove ${name}?`}
        confirmLabel="Remove for good"
      >
        <p>
          Their account, check-ins, points and questions are deleted for good. Past events will show one fewer
          attendee. If they come back, they register again as a new member.
        </p>
      </ConfirmDelete>
    </DangerZone>
  );
}
