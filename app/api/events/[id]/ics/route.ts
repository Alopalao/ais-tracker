import { NextResponse } from "next/server";
import { getPublicEvent } from "@/lib/data/events";
import { buildIcs } from "@/lib/calendar-links";

/** "Add to my calendar" download. Public event fields only. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const event = await getPublicEvent((await params).id);
  if (!event) return new NextResponse("Not found", { status: 404 });
  const filename = event.title.replace(/[^\w-]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "event";
  return new NextResponse(buildIcs(event), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}.ics"`,
    },
  });
}
