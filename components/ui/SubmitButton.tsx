"use client";
import { useFormStatus } from "react-dom";
import { buttonClass, type ButtonVariant } from "./Button";

/** A submit button that disables itself and shows `pendingLabel` while its form is sending. */
export function SubmitButton({
  children, pendingLabel, variant = "primary", full = false, className = "", disabled = false,
}: { children: React.ReactNode; pendingLabel?: string; variant?: ButtonVariant; full?: boolean; className?: string; disabled?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending || disabled} className={`${buttonClass(variant, full)} ${className}`}>
      {pending && pendingLabel ? pendingLabel : children}
    </button>
  );
}
