import { requireEmployee } from "@/lib/auth";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { TopBar } from "@/components/TopBar";
import { DailyStreakCard, StreakLeaderboard } from "@/components/DailyStreakCard";
import { getCurrentDailyExercise } from "@/lib/dailyExercise";
import { toEmbedUrl } from "@/lib/video";
import { markDailyExerciseDone } from "./actions";

const copy = {
  EN: {
    title: "Daily Exercise",
    done: "Done for today",
    markDone: "Mark as done",
    empty: "No daily exercise has been published yet. Check back soon.",
  },
  ES: {
    title: "Ejercicio Diario",
    done: "Completado por hoy",
    markDone: "Marcar como hecho",
    empty: "Todavía no se ha publicado un ejercicio diario. Vuelve pronto.",
  },
} as const;

export default async function DailyExercisePage() {
  const employee = await requireEmployee();
  const session = await getSession();
  const language = session.language ?? "EN";
  const t = copy[language];

  const exercise = await getCurrentDailyExercise();

  const completion = exercise
    ? await prisma.dailyExerciseCompletion.findUnique({
        where: {
          employeeId_dailyExerciseId: {
            employeeId: employee.id,
            dailyExerciseId: exercise.id,
          },
        },
      })
    : null;

  return (
    <main className="mx-auto min-h-dvh max-w-sm">
      <TopBar
        title={t.title}
        language={language}
        name={employee.name}
        backHref="/home"
      />

      <div className="flex flex-col gap-4 p-4">
        <DailyStreakCard employeeId={employee.id} language={language} />
        <StreakLeaderboard
          employeeId={employee.id}
          restaurantId={employee.restaurantId}
          language={language}
        />

        {!exercise && (
          <p className="px-2 py-6 text-center text-sm text-gray-500">
            {t.empty}
          </p>
        )}

        {exercise && (
          <div className="flex flex-col gap-4 rounded-xl border border-gray-200 p-5">
            <h2 className="text-lg font-semibold">
              {language === "EN" ? exercise.titleEn : exercise.titleEs}
            </h2>

            {(() => {
              const videoUrl =
                language === "EN" ? exercise.videoUrlEn : exercise.videoUrlEs;
              const embedUrl = toEmbedUrl(videoUrl);
              return embedUrl ? (
                <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
                  <iframe
                    src={embedUrl}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : null;
            })()}

            {(language === "EN" ? exercise.bodyEn : exercise.bodyEs) && (
              <p className="whitespace-pre-wrap text-sm text-gray-700">
                {language === "EN" ? exercise.bodyEn : exercise.bodyEs}
              </p>
            )}

            {completion ? (
              <span className="self-start rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                {t.done}
              </span>
            ) : (
              <form action={markDailyExerciseDone.bind(null, exercise.id)}>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white"
                >
                  {t.markDone}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
