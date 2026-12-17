import { db, must } from "@/lib/db";
import { currentStudent } from "@/lib/session";
import { fmtDate } from "@/lib/options";
import { studentSignOutAction } from "@/app/actions";
import { CodeSignIn } from "@/app/e/[slug]/JoinForms";

export const dynamic = "force-dynamic";

export default async function MePage({ searchParams }) {
  const { confirmed } = await searchParams;
  const student = await currentStudent();
  const notice = confirmed === "1"
    ? <div className="banner ok">Email confirmed. Thanks!</div>
    : confirmed === "0" ? <div className="banner bad">That confirmation link is invalid or already used.</div> : null;

  if (!student) {
    return <div className="narrow">{notice}<h1>Sign in</h1><CodeSignIn slug="" /></div>;
  }
  const rows = must(await db().from("check_ins")
    .select("id, checked_in_at, method, events(title, starts_at)")
    .eq("student_id", student.id).order("checked_in_at", { ascending: false }));

  return (
    <div className="narrow">
      {notice}
      <h1>{student.name}</h1>
      <p className="muted">{student.email} · {student.email_confirmed ? "email confirmed" : "email not confirmed yet"}</p>
      <div className="stats">
        <div className="stat"><b>{rows.length}</b>events attended</div>
        <div className="stat"><b style={{ fontSize: "1.1rem", padding: "8px 0" }}>{student.paid ? "Paid member" : "Not paid yet"}</b>membership</div>
      </div>
      <div className="card">
        <div className="small muted">{student.major} · {student.school_year}</div>
      </div>
      <h2>My check-ins</h2>
      {rows.length === 0 && <p className="muted">None yet.</p>}
      {rows.map((r) => (
        <div className="card" key={r.id}>
          <strong>{r.events?.title}</strong>
          <div className="muted small">Checked in {fmtDate(r.checked_in_at)}</div>
        </div>
      ))}
      <form action={studentSignOutAction}><button className="secondary">Sign out of this phone</button></form>
    </div>
  );
}
