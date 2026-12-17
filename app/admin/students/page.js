import { db, must } from "@/lib/db";
import { requireOfficer } from "@/lib/admin";
import { fmtDate } from "@/lib/options";
import AdminNav from "../AdminNav";

export const dynamic = "force-dynamic";

export default async function AdminStudents({ searchParams }) {
  const officer = await requireOfficer();
  const q = String((await searchParams).q || "").trim();
  let query = db().from("students")
    .select("id, name, email, major, school_year, paid, email_confirmed, created_at, check_ins(count)");
  if (q) query = query.or(`name.ilike.%${q.replace(/[%,()*]/g, "")}%,email.ilike.%${q.replace(/[%,()*]/g, "")}%`);
  const students = must(await query)
    .map((s) => ({ ...s, attended: s.check_ins?.[0]?.count ?? 0 }))
    .sort((a, b) => b.attended - a.attended || a.name.localeCompare(b.name));

  return (
    <>
      <AdminNav officer={officer} />
      <h1>Students <span className="muted" style={{ fontWeight: 400 }}>({students.length})</span></h1>
      <form className="row" style={{ margin: "12px 0" }}>
        <input name="q" defaultValue={q} placeholder="Search name or email" style={{ maxWidth: 320 }} />
        <button className="secondary">Search</button>
      </form>
      <div className="card" style={{ padding: 0, overflowX: "auto" }}>
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Major</th><th>Year</th><th>Paid</th><th>Joined</th><th className="num">Events</th></tr></thead>
          <tbody>
            {students.length === 0 && <tr><td colSpan={7} className="muted">No students yet.</td></tr>}
            {students.map((s) => (
              <tr key={s.id}>
                <td>{s.name}</td>
                <td className="small">{s.email}{s.email_confirmed ? "" : <span className="muted"> (unconfirmed)</span>}</td>
                <td className="small">{s.major}</td>
                <td className="small">{s.school_year}</td>
                <td>{s.paid ? "Yes" : "No"}</td>
                <td className="small">{fmtDate(s.created_at)}</td>
                <td className="num"><strong>{s.attended}</strong></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
