import { AuthShell } from "@/components/auth/AuthShell";
import { CheckInSuccess } from "@/components/checkin/CheckInSuccess";
import { CompleteProfileForm } from "@/components/checkin/CompleteProfileForm";
import { FirstTimeForm } from "@/components/checkin/FirstTimeForm";
import { NoEventOpen } from "@/components/checkin/NoEventOpen";
import { OpenEventHeader } from "@/components/checkin/OpenEventHeader";
import { safeTag } from "@/lib/actions/state";
import { recordCheckIn } from "@/lib/data/checkins";
import { getNextEvent, getOpenEvent } from "@/lib/data/events";
import { getStudentStats } from "@/lib/data/students";
import { currentStudent } from "@/lib/server/session";
import { firstName } from "@/lib/format";
import { canCheckIn } from "@/lib/types";

export const dynamic = "force-dynamic";

/** The NFC tag's URL: /checkin?tag=<id>. A returning member is checked in on the server, on this request. */
export default async function CheckInPage({ searchParams }: { searchParams: Promise<{ tag?: string }> }) {
  const tag = safeTag((await searchParams).tag);
  const [student, open] = await Promise.all([currentStudent(), getOpenEvent()]);

  if (!open) {
    return <AuthShell><NoEventOpen next={await getNextEvent()} signedIn={!!student} /></AuthShell>;
  }

  if (!student) {
    return (
      <AuthShell>
        <div className="space-y-4">
          <OpenEventHeader event={open} />
          <FirstTimeForm tag={tag} />
        </div>
      </AuthShell>
    );
  }

  const incomplete = (
    <AuthShell>
      <div className="space-y-4">
        <OpenEventHeader event={open} />
        <CompleteProfileForm name={firstName(student.full_name)} tag={tag} />
      </div>
    </AuthShell>
  );
  // An officer who never registered as a member: major and year are recorded with every check-in.
  if (!canCheckIn(student)) return incomplete;

  const result = await recordCheckIn(student.id, open.id, "tap");
  if (result.status === "incomplete") return incomplete;
  if (result.status === "closed") {
    // Window closed between the two reads.
    return <AuthShell><NoEventOpen next={await getNextEvent()} signedIn /></AuthShell>;
  }
  const [stats, next] = await Promise.all([getStudentStats(student.id), getNextEvent(open.ends_at)]);
  return (
    <AuthShell>
      <CheckInSuccess studentName={student.full_name} event={open} result={result} totalPoints={stats.points_total} next={next} />
    </AuthShell>
  );
}
