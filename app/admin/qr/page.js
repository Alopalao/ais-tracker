import QRCode from "qrcode";
import { db, must } from "@/lib/db";
import { requireOfficer } from "@/lib/admin";
import { siteUrl } from "@/lib/site";
import { fmtDate } from "@/lib/options";
import AdminNav from "../AdminNav";

export const dynamic = "force-dynamic";

export default async function QrPage() {
  const officer = await requireOfficer();
  const base = await siteUrl();
  const events = must(await db().from("events").select("id, slug, title, starts_at, ends_at")
    .gte("ends_at", new Date().toISOString()).order("starts_at"));
  const items = await Promise.all(events.map(async (e) => {
    const url = `${base}/e/${e.slug}`;
    return { ...e, url, img: await QRCode.toDataURL(url, { width: 400, margin: 1 }) };
  }));
  return (
    <>
      <AdminNav officer={officer} />
      <h1>QR codes</h1>
      <p className="muted">These stand in for the NFC tags. Each one is just the event's check-in link.</p>
      {base.includes("localhost") && (
        <div className="banner warn">You opened this on localhost, so the codes point to localhost and a phone can't reach them. Open the deployed site, or your computer's network address.</div>
      )}
      <div className="grid3">
        {items.map((e) => (
          <div className="card" key={e.id} style={{ textAlign: "center" }}>
            <img src={e.img} alt={`QR code for ${e.title}`} style={{ width: "100%", maxWidth: 260 }} />
            <strong style={{ display: "block" }}>{e.title}</strong>
            <div className="small muted">{fmtDate(e.starts_at)} – {fmtDate(e.ends_at)}</div>
            <div className="small" style={{ wordBreak: "break-all" }}><a href={e.url}>{e.url}</a></div>
          </div>
        ))}
      </div>
    </>
  );
}
