"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export type DailyExerciseFormState = { error?: string; success?: boolean };

export async function createDailyExercise(
  _prevState: DailyExerciseFormState,
  formData: FormData
): Promise<DailyExerciseFormState> {
  await requireAdmin();

  const dateInput = String(formData.get("date") ?? "").trim();
  const titleEn = String(formData.get("titleEn") ?? "").trim();
  const titleEs = String(formData.get("titleEs") ?? "").trim();
  const bodyEn = String(formData.get("bodyEn") ?? "").trim();
  const bodyEs = String(formData.get("bodyEs") ?? "").trim();

  if (!dateInput || !titleEn || !titleEs || !bodyEn || !bodyEs) {
    return { error: "All fields are required, for both languages." };
  }

  const date = new Date(`${dateInput}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) {
    return { error: "That date doesn't look right." };
  }

  await prisma.dailyExercise.upsert({
    where: { date },
    create: { date, titleEn, titleEs, bodyEn, bodyEs },
    update: { titleEn, titleEs, bodyEn, bodyEs },
  });

  revalidatePath("/admin/daily");
  revalidatePath("/admin/results");
  revalidatePath("/daily");
  return { success: true };
}

export async function deleteDailyExercise(id: string) {
  await requireAdmin();
  await prisma.dailyExercise.delete({ where: { id } });
  revalidatePath("/admin/daily");
  revalidatePath("/admin/results");
  revalidatePath("/daily");
}
