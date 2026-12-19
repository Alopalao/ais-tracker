import { BottomTabBar } from "@/components/member/BottomTabBar";
import { requireStudent } from "@/lib/server/guards";

export const dynamic = "force-dynamic";

/** Member area: phone-first column with the bottom tab bar. */
export default async function MemberLayout({ children }: { children: React.ReactNode }) {
  await requireStudent();
  return (
    <>
      <main className="mx-auto w-full max-w-lg px-4 pb-28 pt-6">{children}</main>
      <BottomTabBar />
    </>
  );
}
