"use client";
import { useState } from "react";
import { Input } from "@/components/ui/Field";

/** Officers count heads in the room; the note shows how far off check-ins are. Not stored. */
export function HeadcountInput({ checkedIn }: { checkedIn: number }) {
  const [value, setValue] = useState("");
  const headcount = value === "" ? null : Number(value);
  const diff = headcount === null || Number.isNaN(headcount) ? null : headcount - checkedIn;
  return (
    <div className="space-y-2">
      <label htmlFor="headcount" className="block text-sm font-medium">Headcount in the room</label>
      <Input id="headcount" type="number" inputMode="numeric" min={0} value={value} onChange={(e) => setValue(e.target.value)} className="max-w-40 text-lg" />
      <p className="text-sm text-muted" aria-live="polite">
        {diff === null ? "Count the room to compare with check-ins."
          : diff === 0 ? "Matches the check-ins."
          : diff > 0 ? `${diff} more ${diff === 1 ? "person" : "people"} in the room than checked in.`
          : `${-diff} more checked in than in the room.`}
      </p>
    </div>
  );
}
