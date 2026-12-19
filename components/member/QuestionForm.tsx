"use client";
import { useActionState, useEffect, useRef, useState } from "react";
import { askQuestion } from "@/lib/actions/questions";
import { QUESTION_MAX } from "@/lib/constants";
import { Textarea } from "@/components/ui/Field";
import { FormMessage } from "@/components/ui/FormMessage";
import { SubmitButton } from "@/components/ui/SubmitButton";

/** "Ask the speaker" box on the event page. */
export function QuestionForm({ eventId }: { eventId: string }) {
  const [state, action] = useActionState(askQuestion, null);
  const [length, setLength] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) {
      formRef.current?.reset();
      setLength(0);
    }
  }, [state]);
  return (
    <form ref={formRef} action={action} className="space-y-2">
      <input type="hidden" name="event_id" value={eventId} />
      <label htmlFor="question" className="block text-sm font-medium">Ask the speaker</label>
      <Textarea
        id="question" name="body" rows={3} maxLength={QUESTION_MAX} required
        placeholder="Your question goes to the officers, who pass it on."
        defaultValue={state?.values?.body}
        onChange={(e) => setLength(e.target.value.length)}
      />
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs text-muted tabular-nums">{length}/{QUESTION_MAX}</span>
        <SubmitButton pendingLabel="Sending…">Send</SubmitButton>
      </div>
      <FormMessage state={state} />
    </form>
  );
}
