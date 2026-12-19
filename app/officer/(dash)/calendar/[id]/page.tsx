import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { OfficerEventDetail } from "@/components/officer/OfficerEventDetail";
import { can } from "@/lib/auth/permissions";
import { countCheckIns } from "@/lib/data/checkins";
import { getFullEvent } from "@/lib/data/events";
import { listEventQuestionsForOfficer } from "@/lib/data/questions";
import { requireOfficer } from "@/lib/server/guards";

export default async function OfficerEventPage({ params }: { params: Promise<{ id: string }> }) {
  const officer = await requireOfficer("viewDashboard");
  const event = await getFullEvent((await params).id);
  if (!event) notFound();
  const [questions, checkedIn] = await Promise.all([listEventQuestionsForOfficer(event.id), countCheckIns(event.id)]);
  return (
    <>
      <Link href="/officer/calendar" className="mb-2 inline-flex min-h-11 items-center gap-1 text-sm no-underline">
        <ChevronLeft aria-hidden className="size-4" /> Calendar
      </Link>
      <OfficerEventDetail
        event={event} questions={questions} checkedIn={checkedIn}
        canEdit={can(officer.role, "editCalendar")} canForward={can(officer.role, "forwardQuestions")}
      />
    </>
  );
}
