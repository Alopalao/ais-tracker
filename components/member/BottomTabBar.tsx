"use client";
import Link from "next/link";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { BackToTab, rememberTab } from "@/components/ui/BackToTab";
import { TabIcon } from "@/components/ui/TabIcon";
import { CalendarDays, CircleUser, History, House, MessageCircleQuestion } from "lucide-react";

const TABS = [
  { href: "/", label: "Home", icon: House, match: (p: string) => p === "/" },
  { href: "/calendar", label: "Calendar", icon: CalendarDays, match: (p: string) => p.startsWith("/calendar") || p.startsWith("/events") },
  { href: "/history", label: "History", icon: History, match: (p: string) => p.startsWith("/history") },
  { href: "/questions", label: "Questions", icon: MessageCircleQuestion, match: (p: string) => p.startsWith("/questions") },
  { href: "/profile", label: "Profile", icon: CircleUser, match: (p: string) => p.startsWith("/profile") },
];

/** Back to the member tab this page was reached from (e.g. Home or Calendar). */
export function MemberBack({ fallback }: { fallback: string }) {
  return <BackToTab area="member" tabs={TABS} fallback={fallback} />;
}

export function BottomTabBar() {
  const pathname = usePathname();
  useEffect(() => {
    if (TABS.some((t) => t.href === pathname)) rememberTab("member", pathname);
  }, [pathname]);
  return (
    <nav aria-label="Member" className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white pb-[env(safe-area-inset-bottom)]">
      <ul className="mx-auto flex max-w-lg">
        {TABS.map(({ href, label, icon: Icon, match }) => {
          const active = match(pathname);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium no-underline ${active ? "text-navy" : "text-muted"}`}
              >
                <TabIcon icon={Icon} className="size-5" strokeWidth={active ? 2.25 : 1.75} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
