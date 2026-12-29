import { Sidebar } from "@/components/officer/Sidebar";
import { can, type Capability } from "@/lib/auth/permissions";
import { ROLE_LABELS } from "@/lib/constants";
import { requireOfficer } from "@/lib/server/guards";

export const dynamic = "force-dynamic";

/** Which capability each sidebar item needs. Each page checks its own capability too. */
const NAV_ACCESS: Record<string, Capability> = {
  "/officer": "viewDashboard",
  "/officer/live": "checkInByName",
  "/officer/students": "viewDashboard",
  "/officer/events": "viewDashboard",
  "/officer/calendar": "viewDashboard",
  "/officer/questions": "viewDashboard",
};

/** Officer area: dark sidebar on laptops, stacked above the content on phones. */
export default async function OfficerLayout({ children }: { children: React.ReactNode }) {
  const officer = await requireOfficer("checkInByName"); // the lowest bar: every active role
  const allowed = Object.entries(NAV_ACCESS).filter(([, cap]) => can(officer.role, cap)).map(([href]) => href);
  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <Sidebar allowed={allowed} name={officer.full_name} roleLabel={ROLE_LABELS[officer.role]} />
      <main className="min-w-0 flex-1 px-4 py-6 md:px-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
