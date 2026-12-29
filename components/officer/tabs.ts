import type { Tab } from "@/components/ui/BackToTab";

/** Officer sidebar tabs (icons are added in Sidebar.tsx). */
export const OFFICER_TABS = [
  { href: "/officer", label: "Overview" },
  { href: "/officer/live", label: "Live event" },
  { href: "/officer/students", label: "Students" },
  { href: "/officer/events", label: "Events" },
  { href: "/officer/calendar", label: "Calendar" },
  { href: "/officer/questions", label: "Questions" },
] as const satisfies readonly Tab[];
