import { BarList } from "@/components/ui/BarList";
import { Card, CardTitle } from "@/components/ui/Card";
import type { BarDatum } from "@/lib/types";

export function LastEventsCard({ data }: { data: BarDatum[] }) {
  return (
    <Card>
      <CardTitle>Last 4 events</CardTitle>
      <BarList data={data} empty="No past events yet." />
    </Card>
  );
}
