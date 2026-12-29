"use client";
import { useActionState, useRef, useState } from "react";
import { Trash2 } from "lucide-react";
import { removeStudent } from "@/lib/actions/students";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { FormMessage } from "@/components/ui/FormMessage";
import { SubmitButton } from "@/components/ui/SubmitButton";

const WORD = "DELETE";

/** Admins only: a button that opens a window asking to type DELETE before the student is removed. */
export function RemoveStudent({ studentId, name }: { studentId: string; name: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [typed, setTyped] = useState("");
  const [state, action] = useActionState(removeStudent, null);

  const close = () => {
    dialog.current?.close();
    setTyped("");
  };

  return (
    <section className="rounded-card border border-red-200 bg-white p-4">
      <h2 className="text-base font-semibold">Remove student</h2>
      <p className="mt-1 text-sm text-muted">Deletes {name} and everything recorded for them. This can't be undone.</p>
      <Button type="button" variant="danger" className="mt-3" onClick={() => dialog.current?.showModal()}>
        <Trash2 aria-hidden className="size-4" strokeWidth={1.75} />
        Remove student
      </Button>

      <dialog
        ref={dialog}
        onClose={() => setTyped("")}
        aria-labelledby="remove-title"
        className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-card border border-line bg-white p-0 text-ink backdrop:bg-ink/50"
      >
        <form action={action} className="space-y-4 p-5">
          <input type="hidden" name="student_id" value={studentId} />
          <div>
            <h2 id="remove-title" className="text-lg font-semibold">Remove {name}?</h2>
            <p className="mt-1 text-sm text-muted">
              Their account, check-ins, points and questions are deleted for good. Past events will show
              one fewer attendee. If they come back, they register again as a new member.
            </p>
          </div>
          <Field label={`Type ${WORD} to confirm`} htmlFor="confirm-delete">
            <Input
              id="confirm-delete"
              name="confirm"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              autoFocus
            />
          </Field>
          <FormMessage state={state} />
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="secondary" onClick={close}>Cancel</Button>
            <SubmitButton variant="danger" pendingLabel="Removing…" disabled={typed.trim() !== WORD}>
              Remove for good
            </SubmitButton>
          </div>
        </form>
      </dialog>
    </section>
  );
}
