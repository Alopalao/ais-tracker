import { PageLoading } from "@/components/ui/PageLoading";

/** Covers moves between areas (member page ↔ officer dashboard) and sign-in. */
export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-lg px-4 pt-6">
      <PageLoading />
    </main>
  );
}
