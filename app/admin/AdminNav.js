import { officerSignOutAction } from "@/app/actions";

export default function AdminNav({ officer }) {
  return (
    <nav className="tabs">
      <strong>AIS officers</strong>
      <a href="/admin">Events</a>
      <a href="/admin/students">Students</a>
      <a href="/admin/qr">QR codes</a>
      <span className="spacer" />
      <span className="small muted">{officer.email} ({officer.role})</span>
      <form action={officerSignOutAction}><button className="link small">Sign out</button></form>
    </nav>
  );
}
