import type { ReactNode } from "react";

/** Narrow, centered column for check-in and sign-in screens (no tab bar). */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-6">
      <p className="mb-5 font-display text-sm font-semibold tracking-wide text-navy">AIS Tracker</p>
      {children}
    </main>
  );
}
