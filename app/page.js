import { db, must } from "@/lib/db";
import { currentStudent } from "@/lib/session";
import { fmtDate, isOpen } from "@/lib/options";

export const dynamic = "force-dynamic";

export default async function Home() {
  const student = await currentStudent();
  const events = must(await db().from("events")
    .select("id, slug, title, starts_at, ends_at, room, audience")
    .gte("ends_at", new Date().toISOString()).order("starts_at").limit(20));
  return (
    <div className="narrow">
      <h1>AIS Tracker</h1>
      <p className="muted">Scan the code at the door to check in.</p>
      {student
        ? <p>Signed in as <strong>{student.name}</strong> · <a href="/me">My profile</a></p>
        : <p className="small"><a href="/me">Already registered? Sign in</a></p>}
      <h2>Upcoming events</h2>
      {events.length === 0 && <p className="muted">Nothing scheduled.</p>}
      {events.map((e) => (
        <div className="card" key={e.id}>
          <strong>{e.title}</strong> {isOpen(e) && <span className="tag open">Check-in open</span>}
          <div className="muted small">{fmtDate(e.starts_at)}{e.room ? ` · ${e.room}` : ""} · {e.audience}</div>
        </div>
      ))}
      <p className="small muted" style={{ marginTop: 32 }}>Officers: <a href="/admin">sign in</a></p>
    </div>
  );
}
