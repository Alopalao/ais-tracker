import { Chip } from "@/components/ui/Chip";

export function MembershipBadge({ paid, onDark = false }: { paid: boolean; onDark?: boolean }) {
  if (onDark) {
    return paid
      ? <span className="rounded-full bg-amber px-2.5 py-0.5 text-xs font-semibold text-ink">Paid member</span>
      : <span className="rounded-full border border-white/40 px-2.5 py-0.5 text-xs font-medium text-white/90">Unpaid</span>;
  }
  return paid ? <Chip tone="success">Paid</Chip> : <Chip tone="warn">Unpaid</Chip>;
}
