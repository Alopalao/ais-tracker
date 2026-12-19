import type { ComponentProps, ReactNode } from "react";

export const inputClass =
  "block min-h-11 w-full rounded-xl border border-line bg-white px-3 text-base text-ink placeholder:text-muted/70 " +
  "focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy/20 disabled:bg-bg disabled:text-muted";

export function Field({ label, htmlFor, hint, children }: { label: string; htmlFor: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-sm font-medium">{label}</label>
      {children}
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function Input(props: ComponentProps<"input">) {
  return <input {...props} className={`${inputClass} ${props.className ?? ""}`} />;
}

export function Textarea(props: ComponentProps<"textarea">) {
  return <textarea {...props} className={`${inputClass} py-2.5 ${props.className ?? ""}`} />;
}

/** Dropdown backed by a fixed list (enums). `placeholder` adds an empty first option. */
export function Select({
  options, placeholder, ...props
}: ComponentProps<"select"> & { options: readonly string[]; placeholder?: string }) {
  return (
    <select {...props} className={`${inputClass} ${props.className ?? ""}`}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}
