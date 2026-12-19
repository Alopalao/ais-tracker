import type { FormState } from "@/lib/actions/state";

/** Error or success line under a form, announced to screen readers. */
export function FormMessage({ state }: { state: FormState }) {
  if (state?.error) return <p role="alert" className="text-sm font-medium text-red-700">{state.error}</p>;
  if (state?.message) return <p role="status" className="text-sm font-medium text-success">{state.message}</p>;
  return null;
}
