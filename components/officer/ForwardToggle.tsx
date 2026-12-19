import { Check } from "lucide-react";
import { toggleForwarded } from "@/lib/actions/questions";
import { SubmitButton } from "@/components/ui/SubmitButton";

export function ForwardToggle({ questionId, forwarded, canEdit }: { questionId: string; forwarded: boolean; canEdit: boolean }) {
  const label = forwarded ? <><Check aria-hidden className="size-4" strokeWidth={2.25} /> Forwarded</> : "Mark forwarded";
  if (!canEdit) return <span className="text-sm text-muted">{forwarded ? "Forwarded" : "Waiting"}</span>;
  return (
    <form action={toggleForwarded}>
      <input type="hidden" name="question_id" value={questionId} />
      <input type="hidden" name="forwarded" value={String(!forwarded)} />
      <SubmitButton variant={forwarded ? "success" : "secondary"} pendingLabel="Saving…" className="whitespace-nowrap">{label}</SubmitButton>
    </form>
  );
}
