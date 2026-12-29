"use client";
import { BackToTab } from "@/components/ui/BackToTab";
import { OFFICER_TABS } from "./tabs";

/** Back to the officer tab this page was reached from. */
export function OfficerBack({ fallback }: { fallback: string }) {
  return <BackToTab area="officer" tabs={OFFICER_TABS} fallback={fallback} />;
}
