"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export type QuestionInput = {
  text: string;
  choices: string[];
  correctIndex: number;
};

export type LanguageContentInput = {
  videoUrl: string;
  questions: QuestionInput[];
};

export type ModuleFormState = { error?: string; success?: boolean };

function validateLanguageContent(
  label: string,
  content: LanguageContentInput
): string | null {
  if (!content.videoUrl.trim()) {
    return `${label}: a video link is required.`;
  }
  if (content.questions.length === 0) {
    return `${label}: add at least one quiz question.`;
  }
  for (const q of content.questions) {
    if (!q.text.trim()) {
      return `${label}: every question needs text.`;
    }
    const filled = q.choices.filter((c) => c.trim().length > 0);
    if (filled.length < 2) {
      return `${label}: every question needs at least 2 answer choices.`;
    }
    if (q.correctIndex < 0 || q.correctIndex >= q.choices.length) {
      return `${label}: pick the correct answer for every question.`;
    }
  }
  return null;
}

export async function createModule(
  _prevState: ModuleFormState,
  formData: FormData
): Promise<ModuleFormState> {
  await requireAdmin();

  const title = String(formData.get("title") ?? "").trim();
  if (!title) {
    return { error: "Give the module a title." };
  }

  const category = String(formData.get("category") ?? "").trim() || "General";

  let en: LanguageContentInput;
  let es: LanguageContentInput;
  try {
    en = JSON.parse(String(formData.get("en") ?? "{}"));
    es = JSON.parse(String(formData.get("es") ?? "{}"));
  } catch {
    return { error: "Something went wrong reading the form. Please try again." };
  }

  const enError = validateLanguageContent("English", en);
  if (enError) return { error: enError };
  const esError = validateLanguageContent("Spanish", es);
  if (esError) return { error: esError };

  await prisma.trainingModule.create({
    data: {
      title,
      category,
      content: {
        create: [
          {
            language: "EN",
            videoUrl: en.videoUrl.trim(),
            questions: {
              create: en.questions.map((q, order) => ({
                text: q.text.trim(),
                choices: JSON.stringify(q.choices.map((c) => c.trim())),
                correctIndex: q.correctIndex,
                order,
              })),
            },
          },
          {
            language: "ES",
            videoUrl: es.videoUrl.trim(),
            questions: {
              create: es.questions.map((q, order) => ({
                text: q.text.trim(),
                choices: JSON.stringify(q.choices.map((c) => c.trim())),
                correctIndex: q.correctIndex,
                order,
              })),
            },
          },
        ],
      },
    },
  });

  revalidatePath("/admin/modules");
  revalidatePath("/trainings");
  return { success: true };
}
