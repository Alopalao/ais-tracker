import { db, must } from "@/lib/db";
import { requireOfficer } from "@/lib/admin";
import { fmtDate, isOpen } from "@/lib/options";
import AdminNav from "./AdminNav";
import AutoRefresh from "./AutoRefresh";

export const dynamic = "force-dynamic";

export default async function AdminEvents() {
  const officer = await requireOfficer();
  const events = must(await db().from("events")
    .select("id, slug, title, type, starts_at, ends_at, room, check_ins(count)")
    .order("starts_at", { ascending: false }));
  return (
    <>
      <AdminNav officer={officer} />
      <div className="row"><h1 style={{ flex: 1 }}>Events</h1><AutoRefresh seconds={10} /></div>
      <div className="card" style={{ padding: 0, overflowX: "auto" }}>
        <table>
          <thead><tr><th>Event</th><th>When</th><th>Status</th><th className="num">Checked in</th></tr></thead>
          <tbody>
            {events.map((e) => (
              <tr key={e.id}>
                <td><a href={`/admin/events/${e.id}`}>{e.title}</a><div className="small muted">/e/{e.slug}</div></td>
                <td className="small">{fmtDate(e.starts_at)}<br />to {fmtDate(e.ends_at)}</td>
                <td>{isOpen(e) ? <span className="tag open">Open</span> : <span className="tag">Closed</span>}</td>
                <td className="num"><strong>{e.check_ins?.[0]?.count ?? 0}</strong></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
