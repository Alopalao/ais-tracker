import { Chip } from "@/components/ui/Chip";
import { fmtDateTime, fmtTime, plural } from "@/lib/format";

/** "Opens at …", "Open until … · N checked in" or "Ended · N checked in". */
export function CheckInStatus({ opensAt, endsAt, checkedIn }: { opensAt: string; endsAt: string; checkedIn: number }) {
  const now = new Date();
  if (now < new Date(opensAt)) return <p className="text-sm"><Chip>Not open yet</Chip> <span className="ml-1 text-muted">Check-in opens {fmtDateTime(opensAt)}</span></p>;
  if (now <= new Date(endsAt)) return <p className="text-sm"><Chip tone="success">Open now</Chip> <span className="ml-1 text-muted">until {fmtTime(endsAt)} · {plural(checkedIn, "check-in")}</span></p>;
  return <p className="text-sm"><Chip>Ended</Chip> <span className="ml-1 text-muted">{plural(checkedIn, "check-in")}</span></p>;
}
