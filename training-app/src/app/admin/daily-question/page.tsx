import { prisma } from "@/lib/prisma";
import { parseChoices, todayLocal } from "@/lib/dailyQuestion";
import { DailyQuestionForm } from "./DailyQuestionForm";
import { deleteDailyQuestion } from "./actions";

const RECENT_DAYS = 14;

function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function formatDate(date: string): string {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export default async function DailyQuestionsPage() {
  const today = todayLocal();

  const [upcoming, recent, employeeCount] = await Promise.all([
    prisma.dailyQuestion.findMany({
      where: { date: { gte: today } },
      include: { _count: { select: { answers: true } } },
      orderBy: { date: "asc" },
    }),
    prisma.dailyQuestion.findMany({
      where: { date: { lt: today, gte: addDays(today, -RECENT_DAYS) } },
      include: { answers: { select: { correct: true } } },
      orderBy: { date: "desc" },
    }),
    prisma.employee.count({ where: { role: "EMPLOYEE" } }),
  ]);

  // Suggest the first day from today on that doesn't have a question yet.
  const taken = new Set(upcoming.map((q) => q.date));
  let nextFree = today;
  while (taken.has(nextFree)) nextFree = addDays(nextFree, 1);

  const hasToday = taken.has(today);

  return (
    <div className="flex flex-col gap-6">
      {!hasToday && (
        <p className="rounded-lg bg-yellow-50 px-4 py-3 text-sm text-yellow-800">
          There&apos;s no question for today, so employees have nothing to
          answer. Days without a question don&apos;t affect anyone&apos;s streak.
        </p>
      )}

      <DailyQuestionForm defaultDate={nextFree} minDate={today} />

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold">Scheduled</h2>
        {upcoming.length === 0 && (
          <p className="text-sm text-gray-500">Nothing scheduled yet.</p>
        )}
        <ul className="flex flex-col gap-2">
          {upcoming.map((q) => {
            const choices = parseChoices(q.choicesEn);
            return (
              <li
                key={q.id}
                className="flex flex-col gap-1 rounded-xl border border-gray-200 px-4 py-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase text-gray-500">
                    {q.date === today ? "Today" : formatDate(q.date)}
                  </span>
                  {q._count.answers === 0 ? (
                    <form action={deleteDailyQuestion}>
                      <input type="hidden" name="id" value={q.id} />
                      <button
                        type="submit"
                        className="text-xs font-medium text-red-600"
                      >
                        Delete
                      </button>
                    </form>
                  ) : (
                    <span className="text-xs text-gray-500">
                      {q._count.answers}{" "}
                      {q._count.answers === 1 ? "response" : "responses"}
                    </span>
                  )}
                </div>
                <p className="text-sm font-medium">{q.textEn}</p>
                <p className="text-xs text-gray-500">
                  ✓ {choices[q.correctIndexEn]} · {q.textEs}
                </p>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold">Last {RECENT_DAYS} days</h2>
        {recent.length === 0 && (
          <p className="text-sm text-gray-500">No past questions yet.</p>
        )}
        <ul className="flex flex-col gap-2">
          {recent.map((q) => {
            const correct = q.answers.filter((a) => a.correct).length;
            return (
              <li
                key={q.id}
                className="flex flex-col gap-1 rounded-xl border border-gray-200 px-4 py-3"
              >
                <span className="text-xs font-semibold uppercase text-gray-500">
                  {formatDate(q.date)}
                </span>
                <p className="text-sm font-medium">{q.textEn}</p>
                <p className="text-xs text-gray-500">
                  {q.answers.length} of {employeeCount} employees answered ·{" "}
                  {correct} got it right
                </p>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
