"use client";
import { useActionState, useId, useRef, useState, type ReactNode } from "react";
import { Trash2 } from "lucide-react";
import type { FormState } from "@/lib/actions/state";
import { Button } from "./Button";
import { Field, Input } from "./Field";
import { FormMessage } from "./FormMessage";
import { SubmitButton } from "./SubmitButton";

const WORD = "DELETE";

/**
 * A red button that opens a window; the final button stays disabled until DELETE is typed.
 * The server action must check `confirm === "DELETE"` too.
 */
export function ConfirmDelete({ action, fields, buttonLabel, title, children, confirmLabel = "Delete for good" }: {
  action: (prev: FormState, form: FormData) => Promise<FormState>;
  /** Hidden inputs sent with the form, e.g. the id. */
  fields: Record<string, string>;
  buttonLabel: string;
  title: string;
  /** What will be deleted. */
  children: ReactNode;
  confirmLabel?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [typed, setTyped] = useState("");
  const [state, formAction] = useActionState(action, null);
  const id = useId();

  return (
    <>
      <Button type="button" variant="danger" onClick={() => dialog.current?.showModal()}>
        <Trash2 aria-hidden className="size-4" strokeWidth={1.75} />
        {buttonLabel}
      </Button>
      <dialog
        ref={dialog}
        onClose={() => setTyped("")}
        aria-labelledby={`${id}-title`}
        className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-card border border-line bg-white p-0 text-ink backdrop:bg-ink/50"
      >
        <form action={formAction} className="space-y-4 p-5">
          {Object.entries(fields).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
          <div>
            <h2 id={`${id}-title`} className="text-lg font-semibold">{title}</h2>
            <div className="mt-1 space-y-2 text-sm text-muted">{children}</div>
          </div>
          <Field label={`Type ${WORD} to confirm`} htmlFor={`${id}-confirm`}>
            <Input
              id={`${id}-confirm`}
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
            <Button type="button" variant="secondary" onClick={() => dialog.current?.close()}>Cancel</Button>
            <SubmitButton variant="danger" pendingLabel="Deleting…" disabled={typed.trim() !== WORD}>{confirmLabel}</SubmitButton>
          </div>
        </form>
      </dialog>
    </>
  );
}

/** Red-bordered box at the bottom of a page for a delete action. */
export function DangerZone({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3 rounded-card border border-red-200 bg-white p-4">
      <h2 className="text-base font-semibold">{title}</h2>
      {children}
    </section>
  );
}
