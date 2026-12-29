import Link from "next/link";
import type { ComponentProps } from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "success" | "danger";

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-navy text-white hover:bg-navy-dark",
  secondary: "border border-line bg-white text-ink hover:bg-bg",
  ghost: "text-navy hover:bg-navy/5",
  success: "bg-success text-white hover:brightness-95",
  danger: "bg-red-700 text-white hover:bg-red-800",
};

/** Every button is at least 44px tall (touch target). */
export function buttonClass(variant: ButtonVariant = "primary", full = false) {
  return [
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold no-underline",
    "transition-colors disabled:cursor-not-allowed disabled:opacity-60",
    VARIANTS[variant],
    full ? "w-full" : "",
  ].join(" ");
}

type ButtonProps = ComponentProps<"button"> & { variant?: ButtonVariant; full?: boolean };
export function Button({ variant, full, className = "", ...rest }: ButtonProps) {
  return <button {...rest} className={`${buttonClass(variant, full)} ${className}`} />;
}

type LinkButtonProps = ComponentProps<typeof Link> & { variant?: ButtonVariant; full?: boolean };
export function LinkButton({ variant, full, className = "", ...rest }: LinkButtonProps) {
  return <Link {...rest} className={`${buttonClass(variant, full)} ${className}`} />;
}
