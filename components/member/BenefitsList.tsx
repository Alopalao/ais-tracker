import { Check, Lock } from "lucide-react";
import { Card, CardTitle } from "@/components/ui/Card";
import type { Benefit } from "@/lib/types";
import { plural } from "@/lib/format";

export function BenefitsList({ benefits, points }: { benefits: Benefit[]; points: number }) {
  return (
    <Card>
      <CardTitle>Benefits</CardTitle>
      <ul className="divide-y divide-line">
        {benefits.map((b) => {
          const unlocked = points >= b.points_required;
          return (
            <li key={b.id} className="flex min-h-11 items-center justify-between gap-3 py-2">
              <span className="flex items-center gap-2.5">
                {unlocked
                  ? <Check aria-hidden className="size-4 text-success" strokeWidth={2.25} />
                  : <Lock aria-hidden className="size-4 text-muted" strokeWidth={1.75} />}
                <span className={unlocked ? "font-medium" : ""}>{b.name}</span>
              </span>
              <span className={`text-sm ${unlocked ? "font-semibold text-success" : "text-muted"}`}>
                {unlocked ? "Unlocked" : `${plural(b.points_required - points, "point")} needed`}
              </span>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
