import { prisma } from "@/lib/prisma";
import { getStreak, getStreaks, todayLocal } from "@/lib/dailyQuestion";

const TEXT = {
  EN: {
    streak: (n: number) => `${n}-day streak`,
    best: (n: number) => `Best: ${n}`,
    cta: "Answer today's question\u00a0→",
    done: "✓ Done. See the answer\u00a0→",
    none: "No question today",
    leaderboard: "Top streaks",
    you: "you",
    nobody: "No streaks yet. Answer today's question to be first!",
  },
  ES: {
    streak: (n: number) => `Racha de ${n} ${n === 1 ? "día" : "días"}`,
    best: (n: number) => `Mejor: ${n}`,
    cta: "Responde la pregunta de hoy\u00a0→",
    done: "✓ Listo. Ver la respuesta\u00a0→",
    none: "No hay pregunta hoy",
    leaderboard: "Mejores rachas",
    you: "tú",
    nobody: "Aún no hay rachas. ¡Responde la pregunta de hoy para ser el primero!",
  },
};

const LEADERBOARD_SIZE = 3;

/** One slim row, so the trainings below stay the main thing on the page. */
export async function DailyStreakCard({
  employeeId,
  language,
}: {
  employeeId: string;
  language: "EN" | "ES";
}) {
  const t = TEXT[language];
  const [questionsToday, mine] = await Promise.all([
    prisma.dailyQuestion.count({ where: { date: todayLocal() } }),
    getStreak(employeeId),
  ]);

  return (
    <a
      href="/daily-question"
      className="flex items-center justify-between gap-3 rounded-xl border border-orange-200 bg-orange-50 px-4 py-2 text-sm"
    >
      <span className="shrink-0 font-semibold text-orange-800">
        🔥 {t.streak(mine.current)}
        <span className="ml-2 text-xs font-normal text-orange-700">
          {t.best(mine.best)}
        </span>
      </span>
      <span className="text-right text-xs font-medium text-orange-900">
        {questionsToday === 0 ? t.none : mine.doneToday ? t.done : t.cta}
      </span>
    </a>
  );
}

export async function StreakLeaderboard({
  employeeId,
  restaurantId,
  language,
}: {
  employeeId: string;
  restaurantId: string;
  language: "EN" | "ES";
}) {
  const t = TEXT[language];
  const coworkers = await prisma.employee.findMany({
    where: { restaurantId, role: "EMPLOYEE" },
    select: { id: true, name: true },
  });
  const streaks = await getStreaks(coworkers.map((c) => c.id));

  const leaders = coworkers
    .map((c) => ({ ...c, streak: streaks.get(c.id)?.current ?? 0 }))
    .filter((c) => c.streak > 0)
    .sort((a, b) => b.streak - a.streak || a.name.localeCompare(b.name))
    .slice(0, LEADERBOARD_SIZE);

  return (
    <section className="rounded-xl border border-gray-200 px-4 py-3">
      <h2 className="mb-2 text-sm font-semibold uppercase text-gray-500">
        {t.leaderboard}
      </h2>
      {leaders.length === 0 ? (
        <p className="text-sm text-gray-500">{t.nobody}</p>
      ) : (
        <ol className="flex flex-col gap-1">
          {leaders.map((l, i) => (
            <li
              key={l.id}
              className={`flex items-center justify-between text-sm ${
                l.id === employeeId ? "font-semibold" : ""
              }`}
            >
              <span>
                {i + 1}. {l.name}
                {l.id === employeeId && ` (${t.you})`}
              </span>
              <span>🔥 {l.streak}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
