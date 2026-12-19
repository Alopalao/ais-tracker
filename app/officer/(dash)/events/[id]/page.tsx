import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { BreakdownCard } from "@/components/officer/BreakdownCard";
import { EventStatsTiles } from "@/components/officer/EventStatsTiles";
import { PageHeader } from "@/components/ui/PageHeader";
import { getFullEvent } from "@/lib/data/events";
import { getEventAttendance, getEventBreakdown } from "@/lib/data/stats";
import { fmtRange } from "@/lib/format";
import { requireOfficer } from "@/lib/server/guards";

/** Event analytics: tiles, then breakdowns by major, school year and gender (totals only). */
export default async function EventAnalyticsPage({ params }: { params: Promise<{ id: string }> }) {
  await requireOfficer("viewDashboard");
  const event = await getFullEvent((await params).id);
  if (!event) notFound();
  const [attendance, breakdown] = await Promise.all([getEventAttendance(event.id), getEventBreakdown(event.id)]);
  return (
    <>
      <Link href="/officer/events" className="mb-2 inline-flex min-h-11 items-center gap-1 text-sm no-underline">
        <ChevronLeft aria-hidden className="size-4" /> Events
      </Link>
      <PageHeader
        title={event.title}
        subtitle={`${fmtRange(event.starts_at, event.ends_at)}${event.room ? ` · ${event.room}` : ""}`}
        action={<Link href={`/officer/calendar/${event.id}`} className="text-sm">Event details</Link>}
      />
      <div className="space-y-4">
        <EventStatsTiles a={attendance} />
        <div className="grid gap-4 lg:grid-cols-3">
          <BreakdownCard title="By major" data={breakdown.byMajor} />
          <BreakdownCard title="By school year" data={breakdown.byYear} />
          <BreakdownCard title="By gender" data={breakdown.byGender} note="Totals only. Gender is never shown per student." />
        </div>
      </div>
    </>
  );
}
