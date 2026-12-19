"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarRange, LayoutDashboard, ListChecks, LogOut, MessagesSquare, Radio, Users } from "lucide-react";
import { officerSignOut } from "@/lib/actions/officer-auth";

const NAV = [
  { href: "/officer", label: "Overview", icon: LayoutDashboard },
  { href: "/officer/live", label: "Live event", icon: Radio },
  { href: "/officer/students", label: "Students", icon: Users },
  { href: "/officer/events", label: "Events", icon: ListChecks },
  { href: "/officer/calendar", label: "Calendar", icon: CalendarRange },
  { href: "/officer/questions", label: "Questions", icon: MessagesSquare },
] as const;

/** Dark sidebar on laptops; on phones it stacks above the content. `allowed` is filtered by role on the server. */
export function Sidebar({ allowed, name, roleLabel }: { allowed: string[]; name: string; roleLabel: string }) {
  const pathname = usePathname();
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
                  <Icon aria-hidden className="size-4" strokeWidth={1.75} />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="flex items-center justify-between gap-2 border-t border-white/10 px-5 py-3 text-xs text-white/70">
        <span>Signed in as <span className="font-semibold text-white">{name}</span> · {roleLabel}</span>
        <form action={officerSignOut}>
          <button type="submit" className="flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2 text-white/80 hover:bg-white/10 hover:text-white">
            <LogOut aria-hidden className="size-4" strokeWidth={1.75} />
            <span className="sr-only md:not-sr-only">Sign out</span>
          </button>
        </form>
      </div>
    </aside>
  );
}
