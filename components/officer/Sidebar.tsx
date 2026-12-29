"use client";
import Link from "next/link";
import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { CalendarRange, LayoutDashboard, ListChecks, LogOut, MessagesSquare, Radio, Smartphone, Users } from "lucide-react";
import { signOut } from "@/lib/actions/auth";
import { rememberTab } from "@/components/ui/BackToTab";
import { TabIcon } from "@/components/ui/TabIcon";
import { OFFICER_TABS } from "./tabs";

const ICONS = {
  "/officer": LayoutDashboard,
  "/officer/live": Radio,
  "/officer/students": Users,
  "/officer/events": ListChecks,
  "/officer/calendar": CalendarRange,
  "/officer/questions": MessagesSquare,
} as const;
const NAV = OFFICER_TABS.map((t) => ({ ...t, icon: ICONS[t.href] }));

/** Dark sidebar on laptops; on phones it stacks above the content. `allowed` is filtered by role on the server. */
export function Sidebar({ allowed, name, roleLabel }: { allowed: string[]; name: string; roleLabel: string }) {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  // On a tab's own page, remember it (with its filters) for the back buttons on deeper pages.
  useEffect(() => {
    if (NAV.some((n) => n.href === pathname)) rememberTab("officer", search ? `${pathname}?${search}` : pathname);
  }, [pathname, search]);
  const isActive = (href: string) => (href === "/officer" ? pathname === "/officer" : pathname.startsWith(href));
  return (
    <aside className="flex flex-col bg-sidebar text-white md:sticky md:top-0 md:h-dvh md:w-60 md:shrink-0">
      <div className="px-5 pb-2 pt-5">
        <p className="font-display text-lg font-semibold">AIS Tracker</p>
        <p className="text-xs text-white/60">Officer dashboard</p>
      </div>
      <nav aria-label="Officer" className="px-3 py-2 md:flex-1">
        <ul className="flex flex-wrap gap-1 md:flex-col">
          {NAV.filter((n) => allowed.includes(n.href)).map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium no-underline ${
                    active ? "bg-amber text-ink" : "text-white/80 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <TabIcon icon={Icon} className="size-4" strokeWidth={1.75} />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
        <Link
          href="/"
          className="mt-1 flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium text-white/80 no-underline hover:bg-white/10 hover:text-white md:mt-3 md:border-t md:border-white/10 md:pt-3"
        >
          <TabIcon icon={Smartphone} className="size-4" strokeWidth={1.75} />
          My member page
        </Link>
      </nav>
      <div className="flex items-center justify-between gap-2 border-t border-white/10 px-5 py-3 text-xs text-white/70">
        <span>Signed in as <span className="font-semibold text-white">{name}</span> · {roleLabel}</span>
        <form action={signOut}>
          <button type="submit" className="flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2 text-white/80 hover:bg-white/10 hover:text-white">
            <LogOut aria-hidden className="size-4" strokeWidth={1.75} />
            <span className="sr-only md:not-sr-only">Sign out</span>
          </button>
        </form>
      </div>
    </aside>
  );
}
