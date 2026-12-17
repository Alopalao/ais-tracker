import { notFound } from "next/navigation";
import { db, must } from "@/lib/db";
import { currentStudent } from "@/lib/session";
import { checkIn, nextEvent } from "@/lib/checkin";
import { fmtDate, isOpen, MAJORS, YEARS, GENDERS } from "@/lib/options";
import { studentSignOutAction } from "@/app/actions";
import JoinForms from "./JoinForms";

export const dynamic = "force-dynamic";

// Public columns only — private_notes never reaches a member page.
const PUBLIC_COLS = "id, slug, title, starts_at, ends_at, room, audience, description";

function gcalLink(ev) {
  const f = (d) => new Date(d).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const p = new URLSearchParams({
    action: "TEMPLATE", text: ev.title, dates: `${f(ev.starts_at)}/${f(ev.ends_at)}`,
    location: ev.room || "", details: ev.description || "",
  });
  return `https://calendar.google.com/calendar/render?${p}`;
}

export default async function CheckInPage({ params }) {
  const { slug } = await params;
  const event = must(await db().from("events").select(PUBLIC_COLS).eq("slug", slug).maybeSingle());
  if (!event) notFound();

  const student = await currentStudent();
  const open = isOpen(event);

  if (!student) {
    return (
      <div className="narrow">
        <EventHeader event={event} />
        {open ? (
          <JoinForms slug={slug} majors={MAJORS} years={YEARS} genders={GENDERS} />
        ) : (
          <ClosedBanner event={event} />
        )}
      </div>
    );
  }

  const result = await checkIn(student, event, "tap");
  const next = await nextEvent(event.ends_at);

  return (
    <div className="narrow">
      {result.status === "new" && (
        <div className="banner ok"><span className="big">You're in, {student.name.split(" ")[0]}!</span>{event.title}</div>
      )}
      {result.status === "already" && (
        <div className="banner warn">
          <span className="big">Already checked in</span>
          {event.title} · at {fmtDate(result.checkIn.checked_in_at)}
        </div>
      )}
      {result.status === "closed" && <ClosedBanner event={event} />}

      <EventHeader event={event} />

      {next && (
        <div className="card">
          <div className="small muted">Next event</div>
          <strong>{next.title}</strong>
          <div className="muted">{fmtDate(next.starts_at)}{next.room ? ` · ${next.room}` : ""} · {next.audience}</div>
          <p><a className="btn secondary" href={gcalLink(next)} target="_blank" rel="noreferrer">Add to Google Calendar</a></p>
        </div>
      )}

      <div className="row small">
        <a href="/me">My profile</a>
        <span className="muted">·</span>
        <form action={studentSignOutAction}><button className="link">Not {student.name.split(" ")[0]}? Sign out</button></form>
      </div>
    </div>
  );
}

function EventHeader({ event }) {
  return (
    <div className="card">
      <h1>{event.title}</h1>
      <div className="muted">{fmtDate(event.starts_at)} – {fmtDate(event.ends_at)}{event.room ? ` · ${event.room}` : ""}</div>
      {event.description && <p>{event.description}</p>}
    </div>
  );
}

function ClosedBanner({ event }) {
  const early = new Date() < new Date(event.starts_at);
  return (
    <div className="banner bad">
      <span className="big">Check-in is closed</span>
      {early ? `It opens ${fmtDate(event.starts_at)}.` : "This event has ended."}
    </div>
  );
}
