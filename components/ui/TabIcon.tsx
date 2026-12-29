"use client";
import { useLinkStatus } from "next/link";
import { LoaderCircle, type LucideIcon } from "lucide-react";

/** A tab's icon that turns into a spinner while its page loads. Must sit inside a <Link>. */
export function TabIcon({ icon: Icon, className, strokeWidth }: { icon: LucideIcon; className: string; strokeWidth: number }) {
  const { pending } = useLinkStatus();
  return pending ? (
    <LoaderCircle aria-hidden className={`${className} motion-safe:animate-spin`} strokeWidth={strokeWidth} />
  ) : (
    <Icon aria-hidden className={className} strokeWidth={strokeWidth} />
  );
}
