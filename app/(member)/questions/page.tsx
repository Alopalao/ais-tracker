import { MyQuestionsList } from "@/components/member/MyQuestionsList";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { listMyQuestions } from "@/lib/data/questions";
import { requireStudent } from "@/lib/server/guards";

/** My questions tab. */
export default async function MyQuestionsPage() {
  const student = await requireStudent();
  const questions = await listMyQuestions(student.id);
  return (
    <>
      <PageHeader title="My questions" />
      <p className="mb-4 rounded-card border border-line bg-white p-3 text-sm text-muted">
        To ask something new, open an event in the calendar.
      </p>
      {questions.length === 0
        ? <EmptyState title="No questions yet" />
        : <MyQuestionsList questions={questions} />}
    </>
  );
}
