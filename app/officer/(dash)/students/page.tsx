import { StudentFilters } from "@/components/officer/StudentFilters";
import { StudentsTable } from "@/components/officer/StudentsTable";
import { LinkButton } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { can } from "@/lib/auth/permissions";
import { MAJORS, SCHOOL_YEARS } from "@/lib/constants";
import { listStudents, type StudentFilters as Filters } from "@/lib/data/students";
import { requireOfficer } from "@/lib/server/guards";

type Search = { q?: string; major?: string; year?: string; sort?: string };

export default async function StudentsPage({ searchParams }: { searchParams: Promise<Search> }) {
  const officer = await requireOfficer("viewDashboard");
  const sp = await searchParams;
  const filters: Filters = {
    q: sp.q?.slice(0, 80) ?? "",
    major: (MAJORS as readonly string[]).includes(sp.major ?? "") ? sp.major : undefined,
    year: (SCHOOL_YEARS as readonly string[]).includes(sp.year ?? "") ? sp.year : undefined,
    sort: sp.sort === "fewest" ? "fewest" : "most",
  };
  const rows = await listStudents(filters);
  return (
    <>
      <PageHeader
        title="Students"
        subtitle={`${rows.length} shown`}
        action={can(officer.role, "editStudents") && <LinkButton href="/officer/students/new">Add student</LinkButton>}
      />
      <StudentFilters filters={filters} />
      <StudentsTable rows={rows} canEditPaid={can(officer.role, "editStudents")} />
    </>
  );
}
