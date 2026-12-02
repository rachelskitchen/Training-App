import { notFound } from "next/navigation";
import { requireEmployee } from "@/lib/auth";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { toEmbedUrl } from "@/lib/video";
import { QuizPlayer } from "./QuizPlayer";

export default async function TrainingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const employee = await requireEmployee();
  const session = await getSession();
  const language = session.language ?? "EN";

  const [module, content, attempts] = await Promise.all([
    prisma.trainingModule.findUnique({ where: { id } }),
    prisma.moduleContent.findUnique({
      where: { moduleId_language: { moduleId: id, language } },
      include: {
        questions: { orderBy: { order: "asc" } },
        videos: { orderBy: { order: "asc" } },
        images: { orderBy: { order: "asc" } },
      },
    }),
    prisma.attempt.findMany({ where: { employeeId: employee.id, moduleId: id } }),
  ]);

  if (!module || !content) {
    notFound();
  }

  const questions = content.questions.map((q) => ({
    id: q.id,
    text: q.text,
    choices: JSON.parse(q.choices) as string[],
  }));

  return (
    <main className="mx-auto min-h-dvh max-w-sm">
      <header className="flex items-center gap-3 border-b border-gray-200 px-4 py-3">
        <a href="/trainings" className="text-sm text-brand">
          ← Back
        </a>
        <h1 className="text-base font-semibold">{module.title}</h1>
      </header>

      <QuizPlayer
        moduleId={module.id}
        language={language}
        readingContent={content.readingContent}
        images={content.images.map((i) => ({ url: i.url, caption: i.caption }))}
        videos={content.videos.map((v) => ({
          label: v.label,
          url: v.url,
          embedUrl: toEmbedUrl(v.url),
        }))}
        questions={questions}
        passedAlready={attempts.some((a) => a.passed)}
      />
    </main>
  );
}
