import Link from "next/link";
import { OfficerQuestionList } from "@/components/officer/OfficerQuestionList";
import { Card, CardTitle } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { can } from "@/lib/auth/permissions";
import { getCurrentOrNextEvent } from "@/lib/data/events";
import { listEventQuestionsForOfficer } from "@/lib/data/questions";
import { fmtRange } from "@/lib/format";
import { requireOfficer } from "@/lib/server/guards";

/** The next event's questions, ready to forward to the speaker. */
export default async function OfficerQuestionsPage() {
  const officer = await requireOfficer("viewDashboard");
  const event = await getCurrentOrNextEvent();
  if (!event) return <><PageHeader title="Questions" /><EmptyState title="No upcoming event" /></>;
  const questions = await listEventQuestionsForOfficer(event.id);
  const waiting = questions.filter((q) => !q.forwarded).length;
  return (
    <>
      <PageHeader title="Questions" subtitle={<><Link href={`/officer/calendar/${event.id}`}>{event.title}</Link> · {fmtRange(event.starts_at, event.ends_at)}</>} />
      <Card>
        <CardTitle action={<span className="text-sm font-medium text-warn">{waiting} waiting to forward</span>}>
          Member questions ({questions.length})
        </CardTitle>
        <OfficerQuestionList questions={questions} canForward={can(officer.role, "forwardQuestions")} />
      </Card>
    </>
  );
}
