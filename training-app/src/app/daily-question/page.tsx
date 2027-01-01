import { requireEmployee } from "@/lib/auth";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { getStreak, parseChoices, todayLocal } from "@/lib/dailyQuestion";
import { DailyQuestionPlayer, StreakBadge } from "./DailyQuestionPlayer";

const TEXT = {
  EN: {
    title: "Question of the day",
    back: "← Back",
    streak: (n: number) => `${n}-day streak`,
    none: "There's no question today. Check back tomorrow!",
    done: "Correct! Come back tomorrow.",
    missed: "Incorrect. Come back tomorrow.",
    answer: "Correct answer",
    yours: "Your answer",
  },
  ES: {
    title: "Pregunta del día",
    back: "← Volver",
    streak: (n: number) => `Racha de ${n} ${n === 1 ? "día" : "días"}`,
    none: "No hay pregunta hoy. ¡Vuelve mañana!",
    done: "¡Correcto! Vuelve mañana.",
    missed: "Incorrecto. Vuelve mañana.",
    answer: "Respuesta correcta",
    yours: "Tu respuesta",
  },
};

export default async function DailyPage() {
  const employee = await requireEmployee();
  const session = await getSession();
  const language = session.language ?? "EN";
  const t = TEXT[language];

  const today = todayLocal();
  const [question, streak] = await Promise.all([
    prisma.dailyQuestion.findUnique({
      where: { date: today },
      include: { answers: { where: { employeeId: employee.id } } },
    }),
    getStreak(employee.id),
  ]);

  const todaysAnswer = question?.answers[0] ?? null;
  const answeredToday = todaysAnswer !== null;

  const text = language === "ES" ? question?.textEs : question?.textEn;
  const choices = question
    ? parseChoices(language === "ES" ? question.choicesEs : question.choicesEn)
    : [];
  // Only read below once they've answered, so the page never gives it away early.
  const correctIndex =
    language === "ES" ? question?.correctIndexEs : question?.correctIndexEn;
  const wrongIndex =
    todaysAnswer && !todaysAnswer.correct && todaysAnswer.chosenLanguage === language
      ? todaysAnswer.chosenIndex
      : null;

  return (
    <main className="mx-auto min-h-dvh max-w-sm">
      <header className="flex items-center gap-3 border-b border-gray-200 px-4 py-3">
        <a href="/daily" className="text-sm text-brand">
          {t.back}
        </a>
        <h1 className="text-base font-semibold">{t.title}</h1>
      </header>

      <div className="flex flex-col gap-5 p-4">
        {(!question || answeredToday) && (
          <StreakBadge label={t.streak(streak.current)} />
        )}

        {!question ? (
          <p className="rounded-xl border border-gray-200 px-4 py-6 text-center text-sm text-gray-600">
            {t.none}
          </p>
        ) : todaysAnswer ? (
          <>
            <h2 className="text-base font-medium">{text}</h2>
            <ul className="flex flex-col gap-2">
              {choices.map((choice, i) => (
                <li
                  key={i}
                  className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm ${
                    i === correctIndex
                      ? "border-green-400 bg-green-50"
                      : i === wrongIndex
                        ? "border-red-400 bg-red-50"
                        : "border-gray-200"
                  }`}
                >
                  {choice}
                  {i === correctIndex && (
                    <span className="shrink-0 text-xs font-semibold text-green-700">
                      ✓ {t.answer}
                    </span>
                  )}
                  {i === wrongIndex && (
                    <span className="shrink-0 text-xs font-semibold text-red-700">
                      ✗ {t.yours}
                    </span>
                  )}
                </li>
              ))}
            </ul>
            <p
              className={`rounded-lg px-4 py-3 text-center text-sm font-medium ${
                todaysAnswer.correct
                  ? "bg-green-100 text-green-700"
                  : "bg-yellow-100 text-yellow-800"
              }`}
            >
              {todaysAnswer.correct ? t.done : t.missed}
            </p>
          </>
        ) : (
          <DailyQuestionPlayer
            questionId={question.id}
            text={text ?? ""}
            choices={choices}
            language={language}
            initialStreak={streak.current}
          />
        )}
      </div>
    </main>
  );
}
