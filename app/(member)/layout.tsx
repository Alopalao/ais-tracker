import Link from "next/link";
import { BottomTabBar } from "@/components/member/BottomTabBar";
import { requireStudent } from "@/lib/server/guards";

export const dynamic = "force-dynamic";

/** Member area: phone-first column with the bottom tab bar. Officers see it too, with a way back to the dashboard. */
export default async function MemberLayout({ children }: { children: React.ReactNode }) {
  const person = await requireStudent();
  return (
    <>
      {person.role && (
        <div className="bg-sidebar text-sm text-white">
          <div className="mx-auto flex max-w-lg items-center justify-between gap-3 px-4 py-2">
            <span className="text-white/70">Your member page</span>
            <Link href="/officer" className="font-medium text-white">Officer dashboard →</Link>
          </div>
        </div>
      )}
      <main className="mx-auto w-full max-w-lg px-4 pb-28 pt-6">{children}</main>
      <BottomTabBar />
    </>
  );
}
