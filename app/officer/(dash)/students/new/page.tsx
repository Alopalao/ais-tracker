import { AddStudentForm } from "@/components/officer/AddStudentForm";
import { OfficerBack } from "@/components/officer/OfficerBack";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireOfficer } from "@/lib/server/guards";

/** Admin and membership roles add a student without an event. */
export default async function NewStudentPage() {
  await requireOfficer("editStudents");
  return (
    <>
      <OfficerBack fallback="/officer/students" />
      <PageHeader title="Add student" subtitle="For walk-ins and sign-up sheets. No check-in is recorded and no email is sent." />
      <AddStudentForm />
    </>
  );
}
