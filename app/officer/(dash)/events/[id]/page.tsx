import { notFound } from "next/navigation";
import { OfficerBack } from "@/components/officer/OfficerBack";
import { AttendeeList } from "@/components/officer/AttendeeList";
import { BreakdownCard } from "@/components/officer/BreakdownCard";
import { EventStatsTiles } from "@/components/officer/EventStatsTiles";
import { OfficerEventDetail } from "@/components/officer/OfficerEventDetail";
import { Card } from "@/components/ui/Card";
import { can } from "@/lib/auth/permissions";
import { getLatestCheckIns } from "@/lib/data/checkins";
import { getFullEvent, isUuid } from "@/lib/data/events";
import { listEventQuestionsForOfficer } from "@/lib/data/questions";
import { getEventAttendance, getEventBreakdown } from "@/lib/data/stats";
import { fmtDateTime } from "@/lib/format";
import { requireOfficer } from "@/lib/server/guards";

/**
 * One page per event, from the Events list or the Calendar: details, private notes and member
 * questions, then attendance (tiles and breakdowns by major, year and gender, totals only).
 */
export default async function OfficerEventPage({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ from?: string }>;
}) {
  const officer = await requireOfficer("viewDashboard");
  const [{ id }, { from }] = await Promise.all([params, searchParams]);
  const event = isUuid(id) ? await getFullEvent(id) : null;
  if (!event) notFound();
  const [attendance, breakdown, questions, attendees] = await Promise.all([
    getEventAttendance(event.id), getEventBreakdown(event.id), listEventQuestionsForOfficer(event.id),
    getLatestCheckIns(event.id, 500),
  ]);
  const checkInOpened = new Date(event.checkin_opens_at) <= new Date() || attendance.checked_in > 0;

  return (
    <>
      <OfficerBack fallback={from === "calendar" ? "/officer/calendar" : "/officer/events"} />
      <div className="space-y-6">
        <OfficerEventDetail
          event={event} questions={questions} checkedIn={attendance.checked_in}
          canEdit={can(officer.role, "editCalendar")} canForward={can(officer.role, "forwardQuestions")}
        />
        <section className="space-y-4" aria-labelledby="attendance-title">
          <h2 id="attendance-title" className="text-lg font-semibold">Attendance</h2>
          {checkInOpened ? (
            <>
              <EventStatsTiles a={attendance} />
              <div className="grid gap-4 lg:grid-cols-3">
                <BreakdownCard title="By major" data={breakdown.byMajor} />
                <BreakdownCard title="By school year" data={breakdown.byYear} />
                <BreakdownCard title="By gender" data={breakdown.byGender} note="Totals only. Gender is never shown per student." />
              </div>
              <AttendeeList rows={attendees} total={attendance.checked_in} linkNames />
            </>
          ) : (
            <Card><p className="text-sm text-muted">Attendance appears once check-in opens, {fmtDateTime(event.checkin_opens_at)}.</p></Card>
          )}
        </section>
      </div>
    </>
  );
}
