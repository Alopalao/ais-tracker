import QRCode from "qrcode";
import { siteUrl } from "@/lib/server/site";

/** Backup for the NFC tag: a QR code with the same /checkin link. */
export async function DoorCodeCard() {
  const url = `${await siteUrl()}/checkin?tag=door`;
  const img = await QRCode.toDataURL(url, { width: 320, margin: 1 });
  return (
    <details className="rounded-card border border-line bg-white p-4">
      <summary className="min-h-11 cursor-pointer content-center text-sm font-medium">No NFC tag? Show the check-in QR code</summary>
      <div className="mt-3 flex flex-col items-center gap-2 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element -- generated data URL */}
        <img src={img} alt="QR code that opens the check-in page" className="w-56" />
        <p className="break-all text-xs text-muted">{url}</p>
        {url.includes("localhost") && <p className="text-xs text-warn">This is a localhost link, so phones can't open it. Use the deployed site.</p>}
      </div>
    </details>
  );
}
