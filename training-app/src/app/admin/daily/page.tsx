import { prisma } from "@/lib/prisma";
import { DailyExerciseForm } from "./DailyExerciseForm";
import { deleteDailyExercise } from "./actions";

export default async function AdminDailyPage() {
  const exercises = await prisma.dailyExercise.findMany({
    orderBy: { date: "desc" },
  });

  return (
    <div className="flex flex-col gap-6">
      <DailyExerciseForm />

      <div className="flex flex-col gap-2">
        <h2 className="text-sm font-semibold">Scheduled exercises</h2>
        <ul className="flex flex-col gap-2">
          {exercises.map((e) => (
            <li
              key={e.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 px-4 py-3 text-sm"
            >
              <div>
                <p className="font-medium">
                  {e.date.toISOString().slice(0, 10)} — {e.titleEn}
                </p>
                <p className="text-xs text-gray-500">{e.titleEs}</p>
              </div>
              <form action={deleteDailyExercise.bind(null, e.id)}>
                <button
                  type="submit"
                  className="rounded-full border border-gray-300 px-3 py-1 text-xs font-medium text-gray-600"
                >
                  Delete
                </button>
              </form>
            </li>
          ))}
          {exercises.length === 0 && (
            <p className="text-sm text-gray-500">
              No daily exercises scheduled yet.
            </p>
          )}
        </ul>
      </div>
    </div>
  );
}
