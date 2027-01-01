"use server";

import { requireEmployee } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { getStreak, todayLocal } from "@/lib/dailyQuestion";

export type DailyResult =
  | { ok: true; correct: boolean; correctIndex: number; streak: number }
  | { ok: false; error: string };

export async function answerDailyQuestion(
  questionId: string,
  choiceIndex: number
): Promise<DailyResult> {
  const employee = await requireEmployee();
  const session = await getSession();
  const language = session.language ?? "EN";

  // Only today's question can be answered, so nobody can backfill old days.
  const question = await prisma.dailyQuestion.findUnique({
    where: { id: questionId },
  });
  if (!question || question.date !== todayLocal()) {
    return {
      ok: false,
      error:
        language === "ES"
          ? "Esta pregunta ya no está disponible. Recarga la página."
          : "This question is no longer available. Reload the page.",
    };
  }

  const correctIndex =
    language === "ES" ? question.correctIndexEs : question.correctIndexEn;

  // One answer per day: if they've already answered (e.g. from another tab),
  // keep their first answer instead of letting them try again.
  const existing = await prisma.dailyAnswer.findUnique({
    where: { employeeId_questionId: { employeeId: employee.id, questionId } },
  });

  let correct: boolean;
  if (existing) {
    correct = existing.correct;
  } else {
    correct = choiceIndex === correctIndex;
    try {
      await prisma.dailyAnswer.create({
        data: {
          employeeId: employee.id,
          questionId,
          date: question.date,
          tries: 1,
          correct,
          completedAt: new Date(),
          chosenIndex: choiceIndex,
          chosenLanguage: language,
        },
      });
    } catch {
      // A double-tap can race two submissions; the unique index keeps only
      // the first, so report whatever was actually saved.
      const saved = await prisma.dailyAnswer.findUnique({
        where: { employeeId_questionId: { employeeId: employee.id, questionId } },
      });
      if (!saved) throw new Error("Could not save the answer");
      correct = saved.correct;
    }
  }

  const streak = await getStreak(employee.id);
  return { ok: true, correct, correctIndex, streak: streak.current };
}
