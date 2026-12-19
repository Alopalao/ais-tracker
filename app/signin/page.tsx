import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { MemberSignIn } from "@/components/auth/MemberSignIn";
import { safeNext } from "@/lib/actions/state";
import { currentStudent } from "@/lib/server/session";

export const dynamic = "force-dynamic";

/** New phone, existing member: sign in with an emailed code. */
export default async function SignInPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safeNext((await searchParams).next);
  if (await currentStudent()) redirect(next);
  return (
    <AuthShell>
      <h1 className="text-2xl font-semibold">Sign in</h1>
      <p className="mb-4 mt-1 text-sm text-muted">Use the FIU email you registered with. We'll email you a 6-digit code.</p>
      <MemberSignIn next={next} />
      <p className="mt-6 text-center text-sm text-muted">First time? Tap the AIS tag at the door of any event.</p>
      <p className="mt-2 text-center text-sm"><Link href="/officer/login">Officer sign-in</Link></p>
    </AuthShell>
  );
}
