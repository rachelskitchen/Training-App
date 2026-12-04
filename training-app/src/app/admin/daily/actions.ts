"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { toEmbedUrl } from "@/lib/video";

export type DailyExerciseFormState = { error?: string; success?: boolean };

export async function createDailyExercise(
  _prevState: DailyExerciseFormState,
  formData: FormData
): Promise<DailyExerciseFormState> {
  await requireAdmin();

  const dateInput = String(formData.get("date") ?? "").trim();
  const titleEn = String(formData.get("titleEn") ?? "").trim();
  const titleEs = String(formData.get("titleEs") ?? "").trim();
  const videoUrlEn = String(formData.get("videoUrlEn") ?? "").trim();
  const videoUrlEs = String(formData.get("videoUrlEs") ?? "").trim();
  const bodyEn = String(formData.get("bodyEn") ?? "").trim() || null;
  const bodyEs = String(formData.get("bodyEs") ?? "").trim() || null;

  if (!dateInput || !titleEn || !titleEs || !videoUrlEn || !videoUrlEs) {
    return {
      error:
        "Date, title, and a video link are required, for both languages. The notes field is optional.",
    };
  }

  const date = new Date(`${dateInput}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) {
    return { error: "That date doesn't look right." };
  }

  if (!toEmbedUrl(videoUrlEn) || !toEmbedUrl(videoUrlEs)) {
    return {
      error: "Video links need to be a YouTube or Vimeo link, for both languages.",
    };
  }

  await prisma.dailyExercise.upsert({
    where: { date },
    create: { date, titleEn, titleEs, videoUrlEn, videoUrlEs, bodyEn, bodyEs },
    update: { titleEn, titleEs, videoUrlEn, videoUrlEs, bodyEn, bodyEs },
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
