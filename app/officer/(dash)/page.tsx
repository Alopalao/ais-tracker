import { LastEventsCard } from "@/components/officer/LastEventsCard";
import { NextEventPanel } from "@/components/officer/NextEventPanel";
import { OverviewTiles } from "@/components/officer/OverviewTiles";
import { PageHeader } from "@/components/ui/PageHeader";
import { getCurrentOrNextEvent } from "@/lib/data/events";
import { getOverview } from "@/lib/data/stats";
import { requireOfficer } from "@/lib/server/guards";

/** Overview (landing page). */
export default async function OverviewPage() {
  await requireOfficer("viewDashboard");
  const [overview, next] = await Promise.all([getOverview(), getCurrentOrNextEvent()]);
  return (
    <>
      <PageHeader title="Overview" />
      <div className="space-y-4">
        <OverviewTiles {...overview} />
        <div className="grid gap-4 lg:grid-cols-2">
          <NextEventPanel event={next} />
          <LastEventsCard data={overview.lastEvents} />
        </div>
      </div>
    </>
  );
}
