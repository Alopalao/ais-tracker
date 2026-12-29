import { MembershipBadge } from "@/components/member/MembershipBadge";
import { ProfileForm } from "@/components/member/ProfileForm";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { signOut } from "@/lib/actions/auth";
import { PRIVACY_LINE } from "@/lib/constants";
import { requireStudent } from "@/lib/server/guards";

/** Profile tab: major and school year are editable; the rest is read-only. */
export default async function ProfilePage() {
  const student = await requireStudent();
  return (
    <>
      <PageHeader title="Profile" action={<MembershipBadge paid={student.paid} />} />
      <Card>
        <ProfileForm fullName={student.full_name} email={student.fiu_email} major={student.major} schoolYear={student.school_year} />
      </Card>
      <p className="mt-4 text-xs text-muted">{PRIVACY_LINE}</p>
      <form action={signOut} className="mt-6">
        <SubmitButton variant="secondary" full>Sign out of this device</SubmitButton>
      </form>
    </>
  );
}
