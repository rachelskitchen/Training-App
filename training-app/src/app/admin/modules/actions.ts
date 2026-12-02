"use server";

import { revalidatePath } from "next/cache";
import { put } from "@vercel/blob";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export type QuestionInput = {
  text: string;
  choices: string[];
  correctIndex: number;
};

export type VideoInput = {
  label: string;
  url: string;
};

export type LanguageContentInput = {
  readingContent: string;
  videos: VideoInput[];
  questions: QuestionInput[];
};

export type ModuleFormState = { error?: string; success?: boolean };

function validateLanguageContent(
  label: string,
  content: LanguageContentInput
): string | null {
  const videos = content.videos.filter((v) => v.url.trim().length > 0);
  if (videos.length === 0 && !content.readingContent.trim()) {
    return `${label}: add at least one video link, or some reading content.`;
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

  function videosToCreate(videos: VideoInput[]) {
    return videos
      .filter((v) => v.url.trim().length > 0)
      .map((v, order) => ({
        label: v.label.trim() || `Video ${order + 1}`,
        url: v.url.trim(),
        order,
      }));
  }

  async function imagesToCreate(
    files: FormDataEntryValue[],
    captions: FormDataEntryValue[]
  ) {
    const uploads = files
      .map((file, i) => ({ file, caption: captions[i] }))
      .filter(
        (entry): entry is { file: File; caption: FormDataEntryValue } =>
          entry.file instanceof File && entry.file.size > 0
      );
    const results = await Promise.all(
      uploads.map((u) =>
        put(`modules/${crypto.randomUUID()}-${u.file.name}`, u.file, {
          access: "public",
          addRandomSuffix: false,
        })
      )
    );
    return results.map((blob, order) => ({
      url: blob.url,
      order,
      caption: String(uploads[order].caption ?? "").trim() || null,
    }));
  }

  const [enImages, esImages] = await Promise.all([
    imagesToCreate(
      formData.getAll("en-images"),
      formData.getAll("en-images-captions")
    ),
    imagesToCreate(
      formData.getAll("es-images"),
      formData.getAll("es-images-captions")
    ),
  ]);

  await prisma.trainingModule.create({
    data: {
      title,
      category,
      content: {
        create: [
          {
            language: "EN",
            readingContent: en.readingContent.trim() || null,
            images: { create: enImages },
            videos: { create: videosToCreate(en.videos) },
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
            readingContent: es.readingContent.trim() || null,
            images: { create: esImages },
            videos: { create: videosToCreate(es.videos) },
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
