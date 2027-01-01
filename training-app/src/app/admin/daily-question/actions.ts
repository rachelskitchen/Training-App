"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isValidDate, todayLocal } from "@/lib/dailyQuestion";

export type DailyFormState = { error?: string; success?: string };

function readLanguage(formData: FormData, prefix: "en" | "es", label: string) {
  const text = String(formData.get(`${prefix}-text`) ?? "").trim();
  const rawChoices = [0, 1, 2, 3].map((i) =>
    String(formData.get(`${prefix}-choice-${i}`) ?? "").trim()
  );
  const correctRaw = formData.get(`${prefix}-correct`);

  if (!text) return { error: `${label}: write the question.` };

  // Keep only filled-in choices, remembering where the correct one ends up.
  const choices: string[] = [];
  let correctIndex = -1;
  rawChoices.forEach((choice, i) => {
    if (!choice) return;
    if (String(i) === correctRaw) correctIndex = choices.length;
    choices.push(choice);
  });

  if (choices.length < 2) return { error: `${label}: add at least 2 choices.` };
  if (correctIndex === -1)
    return { error: `${label}: mark which filled-in choice is correct.` };

  return { text, choices, correctIndex };
}

export async function createDailyQuestion(
  _prevState: DailyFormState,
  formData: FormData
): Promise<DailyFormState> {
  await requireAdmin();

  const date = String(formData.get("date") ?? "");
  if (!isValidDate(date)) return { error: "Pick a date." };
  if (date < todayLocal())
    return { error: "Pick today or a future date — past days can't be changed." };

  const en = readLanguage(formData, "en", "English");
  if ("error" in en) return { error: en.error };
  const es = readLanguage(formData, "es", "Spanish");
  if ("error" in es) return { error: es.error };

  const existing = await prisma.dailyQuestion.findUnique({ where: { date } });
  if (existing) {
    return {
      error: `There's already a question for ${date}. Delete it first or pick another day.`,
    };
  }

  await prisma.dailyQuestion.create({
    data: {
      date,
      textEn: en.text,
      choicesEn: JSON.stringify(en.choices),
      correctIndexEn: en.correctIndex,
      textEs: es.text,
      choicesEs: JSON.stringify(es.choices),
      correctIndexEs: es.correctIndex,
    },
  });

  revalidatePath("/admin/daily-question");
  return { success: `Question saved for ${date}.` };
}

export async function deleteDailyQuestion(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");

  const question = await prisma.dailyQuestion.findUnique({
    where: { id },
    include: { _count: { select: { answers: true } } },
  });
  // Deleting a question someone already answered would rewrite their
  // streak history, so only unanswered questions can be removed.
  if (!question || question.date < todayLocal() || question._count.answers > 0) {
    return;
  }

  await prisma.dailyQuestion.delete({ where: { id } });
  revalidatePath("/admin/daily-question");
}
