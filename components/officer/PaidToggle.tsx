import { togglePaid } from "@/lib/actions/students";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { Chip } from "@/components/ui/Chip";

/** Admin/membership can flip Paid; everyone else sees Yes/No. */
export function PaidToggle({ studentId, paid, canEdit }: { studentId: string; paid: boolean; canEdit: boolean }) {
  if (!canEdit) return paid ? <Chip tone="success">Yes</Chip> : <Chip>No</Chip>;
  return (
    <form action={togglePaid} className="inline">
      <input type="hidden" name="student_id" value={studentId} />
      <input type="hidden" name="paid" value={String(!paid)} />
      <SubmitButton variant={paid ? "success" : "secondary"} pendingLabel="Saving…" className="min-w-20">
        {paid ? "Paid" : "Unpaid"}
      </SubmitButton>
    </form>
  );
}
