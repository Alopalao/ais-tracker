import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { db, must } from "@/lib/db";
import { requireOfficer } from "@/lib/admin";
import { siteUrl } from "@/lib/site";
import { fmtDate, isOpen } from "@/lib/options";
import AdminNav from "../../AdminNav";
import AutoRefresh from "../../AutoRefresh";

export const dynamic = "force-dynamic";

function tally(rows, key, fallback = "Not shared") {
  const m = new Map();
  for (const r of rows) { const k = key(r) || fallback; m.set(k, (m.get(k) || 0) + 1); }
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}

export default async function AdminEvent({ params }) {
  const officer = await requireOfficer();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const event = must(await db().from("events").select("*").eq("id", id).maybeSingle());
  if (!event) notFound();

  const rows = must(await db().from("check_ins")
    .select("id, student_id, checked_in_at, method, major, school_year, students(name, email, gender, paid)")
    .eq("event_id", id).order("checked_in_at", { ascending: false }));

  // First-timer = this check-in is the student's earliest check-in ever.
  const firstById = new Map();
  if (rows.length) {
    const all = must(await db().from("check_ins").select("id, student_id, checked_in_at")
      .in("student_id", rows.map((r) => r.student_id)).order("checked_in_at"));
    for (const c of all) if (!firstById.has(c.student_id)) firstById.set(c.student_id, c.id);
  }
  const isFirst = (r) => firstById.get(r.student_id) === r.id;
  const firstTimers = rows.filter(isFirst).length;
  const paid = rows.filter((r) => r.students?.paid).length;

  const url = `${await siteUrl()}/e/${event.slug}`;
  const qr = await QRCode.toDataURL(url, { width: 400, margin: 1 });

  const breakdowns = [
    ["By major", tally(rows, (r) => r.major)],
    ["By school year", tally(rows, (r) => r.school_year)],
    // Gender is shown as totals only — never next to a name.
    ["By gender", tally(rows, (r) => r.students?.gender)],
  ];

  return (
    <>
      <AdminNav officer={officer} />
      <div className="row">
        <div style={{ flex: 1 }}>
          <h1>{event.title} {isOpen(event) ? <span className="tag open">Open</span> : <span className="tag">Closed</span>}</h1>
          <div className="muted">{fmtDate(event.starts_at)} – {fmtDate(event.ends_at)}{event.room ? ` · ${event.room}` : ""} · {event.audience}</div>
        </div>
        <AutoRefresh seconds={5} />
      </div>
      {event.private_notes && <p className="small"><span className="tag">Private notes</span> {event.private_notes}</p>}

      <div className="stats" style={{ marginTop: 16 }}>
        <div className="stat"><b>{rows.length}</b>checked in</div>
        <div className="stat"><b>{firstTimers}</b>first-timers</div>
        <div className="stat"><b>{rows.length - firstTimers}</b>returning</div>
        <div className="stat"><b>{paid}</b>paid members</div>
      </div>

      <div className="grid3" style={{ marginTop: 16 }}>
        {breakdowns.map(([title, list]) => (
          <div className="card" key={title} style={{ margin: 0 }}>
            <strong>{title}</strong>
            {list.length === 0 ? <p className="muted small">No data yet.</p> : (
              <table><tbody>{list.map(([k, n]) => <tr key={k}><td>{k}</td><td className="num">{n}</td></tr>)}</tbody></table>
            )}
          </div>
        ))}
      </div>

      <h2>Attendees</h2>
      <div className="card" style={{ padding: 0, overflowX: "auto" }}>
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Major</th><th>Year</th><th></th><th>Time</th><th>How</th></tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={7} className="muted">No check-ins yet.</td></tr>}
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{r.students?.name}</td>
                <td className="small">{r.students?.email}</td>
                <td className="small">{r.major}</td>
                <td className="small">{r.school_year}</td>
                <td>{isFirst(r) ? <span className="tag new">First time</span> : <span className="tag">Returning</span>}</td>
                <td className="small">{fmtDate(r.checked_in_at)}</td>
                <td className="small">{r.method}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Check-in QR code</h2>
      <div className="card qr">
        <img src={qr} alt="QR code for this event's check-in link" />
        <div className="small" style={{ wordBreak: "break-all" }}><a href={url}>{url}</a></div>
      </div>
    </>
  );
}
