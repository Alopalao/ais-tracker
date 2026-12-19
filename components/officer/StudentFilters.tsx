import { MAJORS, SCHOOL_YEARS } from "@/lib/constants";
import { Input, Select } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import type { StudentFilters as Filters } from "@/lib/data/students";

/** Plain GET form: filters live in the URL, so they work without JavaScript and can be bookmarked. */
export function StudentFilters({ filters }: { filters: Filters }) {
  return (
    <form className="mb-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-[1fr_auto_auto_auto_auto]" role="search">
      <label className="sr-only" htmlFor="q">Search by name</label>
      <Input id="q" name="q" type="search" placeholder="Search by name or email" defaultValue={filters.q} />
      <label className="sr-only" htmlFor="major">Major</label>
      <Select id="major" name="major" options={MAJORS} placeholder="All majors" defaultValue={filters.major ?? ""} />
      <label className="sr-only" htmlFor="year">Year</label>
      <Select id="year" name="year" options={SCHOOL_YEARS} placeholder="All years" defaultValue={filters.year ?? ""} />
      <label className="sr-only" htmlFor="sort">Sort</label>
      <select id="sort" name="sort" defaultValue={filters.sort ?? "most"} className="min-h-11 rounded-xl border border-line bg-white px-3">
        <option value="most">Most events first</option>
        <option value="fewest">Fewest events first</option>
      </select>
      <Button type="submit" variant="secondary">Apply</Button>
    </form>
  );
}
