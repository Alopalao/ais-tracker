import "server-only";
import { db, must } from "@/lib/server/db";
import type { Benefit } from "@/lib/types";

export async function listBenefits(): Promise<Benefit[]> {
  return must(await db().from("benefits").select("id, name, points_required, spots")
    .order("points_required")) as Benefit[];
}

/** Unlocked count and the next benefit to aim for, from a points total. */
export function benefitProgress(points: number, benefits: Benefit[]) {
  const unlocked = benefits.filter((b) => b.points_required <= points);
  const next = benefits.find((b) => b.points_required > points) ?? null;
  return {
    unlockedCount: unlocked.length,
    next,
    pointsToNext: next ? next.points_required - points : 0,
    /** 0–1 share of the way to the next benefit (1 when everything is unlocked). */
    progress: next ? Math.min(1, points / Math.max(1, next.points_required)) : 1,
  };
}
