"use server";

import { requireEmployee } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export type SubmitResult = {
  score: number;
  passed: boolean;
  correctIndices: Record<string, number>;
};

export async function submitQuiz(
  moduleId: string,
  answers: Record<string, number>
): Promise<SubmitResult> {
  const employee = await requireEmployee();
  const session = await getSession();
  const language = session.language ?? "EN";

  const content = await prisma.moduleContent.findUnique({
    where: { moduleId_language: { moduleId, language } },
    include: { questions: { orderBy: { order: "asc" } } },
  });

  if (!content) {
    throw new Error("Training content not found");
  }

  let correct = 0;
  const correctIndices: Record<string, number> = {};
  for (const question of content.questions) {
    correctIndices[question.id] = question.correctIndex;
    if (answers[question.id] === question.correctIndex) {
      correct += 1;
    }
  }

  const total = content.questions.length;
  const score = total === 0 ? 0 : Math.round((correct / total) * 100);
  const passed = total > 0 && correct === total;

  await prisma.attempt.create({
    data: {
      employeeId: employee.id,
      moduleId,
      language,
      score,
      passed,
      answers: JSON.stringify(answers),
    },
  });

  return { score, passed, correctIndices };
}
