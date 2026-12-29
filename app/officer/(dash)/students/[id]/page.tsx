import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { PaidToggle } from "@/components/officer/PaidToggle";
import { RemoveStudent } from "@/components/officer/RemoveStudent";
import { StudentAttendance } from "@/components/officer/StudentAttendance";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatTile } from "@/components/ui/StatTile";
import { can } from "@/lib/auth/permissions";
import { isUuid } from "@/lib/data/events";
import { getStudentDetail } from "@/lib/data/students";
import { fmtDateYear } from "@/lib/format";
import { requireOfficer } from "@/lib/server/guards";

/** One student: every event attended, first and most recent. No gender here, by design. */
export default async function StudentPage({ params }: { params: Promise<{ id: string }> }) {
  const officer = await requireOfficer("viewDashboard");
  const { id } = await params;
  const detail = isUuid(id) ? await getStudentDetail(id) : null;
  if (!detail) notFound();
  const { student, stats, attended } = detail;

  return (
    <>
      <Link href="/officer/students" className="mb-2 inline-flex min-h-11 items-center gap-1 text-sm no-underline">
        <ChevronLeft aria-hidden className="size-4" /> Students
      </Link>
      <PageHeader
        title={student.full_name}
        subtitle={`${student.major ?? "No major yet"} · ${student.school_year ?? "No year yet"} · ${student.fiu_email}${student.email_confirmed ? "" : " (not confirmed)"}`}
        action={<PaidToggle studentId={student.id} paid={student.paid} canEdit={can(officer.role, "editStudents")} />}
      />
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatTile label="Events attended" value={stats.events_attended} />
          <StatTile label="Points" value={stats.points_total} />
          <StatTile label="First event" value={stats.first_checkin_at ? fmtDateYear(stats.first_checkin_at) : "None"} />
          <StatTile label="Most recent" value={stats.last_checkin_at ? fmtDateYear(stats.last_checkin_at) : "None"} />
        </div>
        {student.phone && <Card><p className="text-sm"><span className="text-muted">Phone:</span> {student.phone}</p></Card>}
        <StudentAttendance attended={attended} />
        {can(officer.role, "removeStudents") && student.id !== officer.id && (
          <RemoveStudent studentId={student.id} name={student.full_name} />
        )}
      </div>
    </>
  );
}
