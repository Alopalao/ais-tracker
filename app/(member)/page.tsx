import { BenefitsList } from "@/components/member/BenefitsList";
import { ConfirmEmailCard } from "@/components/member/ConfirmEmailCard";
import { NextEventCard } from "@/components/member/NextEventCard";
import { PointsCard } from "@/components/member/PointsCard";
import { StatTile } from "@/components/ui/StatTile";
import { benefitProgress, listBenefits } from "@/lib/data/benefits";
import { getNextEvent } from "@/lib/data/events";
import { getStudentStats } from "@/lib/data/students";
import { firstName } from "@/lib/format";
import Link from "next/link";
import { requireStudent } from "@/lib/server/guards";
import { canCheckIn } from "@/lib/types";

/** Home tab: points, stats, benefits, next event. */
export default async function HomePage() {
  const student = await requireStudent();
  const [stats, benefits, next] = await Promise.all([getStudentStats(student.id), listBenefits(), getNextEvent()]);
  const progress = benefitProgress(stats.points_total, benefits);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Hi, {firstName(student.full_name)}</h1>
      {!student.email_confirmed && <ConfirmEmailCard email={student.fiu_email} />}
      {!canCheckIn(student) && (
        <p className="rounded-card border border-amber/60 bg-amber/10 p-4 text-sm">
          Add your major and school year in <Link href="/profile">Profile</Link> to check in at events and earn points.
        </p>
      )}
      <PointsCard points={stats.points_total} paid={student.paid} {...progress} />
      <div className="grid grid-cols-2 gap-3">
        <StatTile label="Events attended" value={stats.events_attended} />
        <StatTile label="Benefits unlocked" value={progress.unlockedCount} />
      </div>
      {next && <NextEventCard event={next} />}
      <BenefitsList benefits={benefits} points={stats.points_total} />
    </div>
  );
}
