import { ProgressBar } from "@/components/ui/ProgressBar";
import type { Benefit } from "@/lib/types";
import { plural } from "@/lib/format";
import { MembershipBadge } from "./MembershipBadge";

/** Navy card at the top of Home: total, progress to the next benefit, paid badge. */
export function PointsCard({ points, paid, next, pointsToNext, progress }: {
  points: number; paid: boolean; next: Benefit | null; pointsToNext: number; progress: number;
}) {
  return (
    <section className="rounded-card bg-navy p-5 text-white">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-white/75">Your points</p>
          <p className="font-display text-5xl font-semibold tabular-nums text-amber">{points}</p>
        </div>
        <MembershipBadge paid={paid} onDark />
      </div>
      <div className="mt-4 space-y-2">
        <ProgressBar value={progress} tone="amber" label="Progress to the next benefit" />
        <p className="text-sm text-white/85">
          {next ? `${plural(pointsToNext, "more point")} to unlock ${next.name}` : "Every benefit is unlocked. Nice work."}
        </p>
      </div>
    </section>
  );
}
