import { BarList } from "@/components/ui/BarList";
import { Card, CardTitle } from "@/components/ui/Card";
import type { BarDatum } from "@/lib/types";

export function BreakdownCard({ title, data, note }: { title: string; data: BarDatum[]; note?: string }) {
  return (
    <Card>
      <CardTitle>{title}</CardTitle>
      <BarList data={data} empty="No check-ins yet." />
      {note && <p className="mt-3 text-xs text-muted">{note}</p>}
    </Card>
  );
}
