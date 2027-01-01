import { prisma } from "@/lib/prisma";
import { getCurrentDailyExercise } from "@/lib/dailyExercise";
import { getStreaks } from "@/lib/dailyQuestion";

export default async function ResultsPage() {
  const [employees, modules, dailyExercise] = await Promise.all([
    prisma.employee.findMany({
      where: { role: "EMPLOYEE" },
      include: {
        restaurant: true,
        attempts: true,
        dailyExerciseCompletions: true,
      },
      orderBy: { name: "asc" },
    }),
    prisma.trainingModule.findMany({ orderBy: { createdAt: "asc" } }),
    getCurrentDailyExercise(),
  ]);
  const streaks = await getStreaks(employees.map((e) => e.id));

  function statusFor(employeeId: string, moduleId: string, attempts: { employeeId: string; moduleId: string; passed: boolean }[]) {
    const relevant = attempts.filter(
      (a) => a.employeeId === employeeId && a.moduleId === moduleId
    );
    if (relevant.length === 0) return "Not started";
    return relevant.some((a) => a.passed) ? "Passed" : "Retake needed";
  }

  function dailyStatusFor(
    completions: { dailyExerciseId: string }[]
  ) {
    if (!dailyExercise) return "Not scheduled";
    return completions.some((c) => c.dailyExerciseId === dailyExercise.id)
      ? "Done"
      : "Not done";
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200">
      <table className="w-full text-left text-sm">
        <thead className="bg-gray-50 text-xs uppercase text-gray-500">
          <tr>
            <th className="px-3 py-2">Employee</th>
            <th className="px-3 py-2">Restaurant</th>
            {modules.map((m) => (
              <th key={m.id} className="px-3 py-2">
                {m.title}
              </th>
            ))}
            <th className="px-3 py-2">Daily Exercise</th>
            <th className="px-3 py-2 whitespace-nowrap">Daily streak</th>
          </tr>
        </thead>
        <tbody>
          {employees.map((e) => (
            <tr key={e.id} className="border-t border-gray-100">
              <td className="px-3 py-2 font-medium">{e.name}</td>
              <td className="px-3 py-2">{e.restaurant.name}</td>
              {modules.map((m) => {
                const status = statusFor(e.id, m.id, e.attempts);
                return (
                  <td key={m.id} className="px-3 py-2">
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-semibold ${
                        status === "Passed"
                          ? "bg-green-100 text-green-700"
                          : status === "Retake needed"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {status}
                    </span>
                  </td>
                );
              })}
              <td className="px-3 py-2">
                {(() => {
                  const status = dailyStatusFor(e.dailyExerciseCompletions);
                  return (
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-semibold ${
                        status === "Done"
                          ? "bg-green-100 text-green-700"
                          : status === "Not done"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {status}
                    </span>
                  );
                })()}
              </td>
              <td className="px-3 py-2 whitespace-nowrap">
                🔥 {streaks.get(e.id)?.current ?? 0}
                <span className="ml-1 text-xs text-gray-500">
                  (best {streaks.get(e.id)?.best ?? 0})
                </span>
              </td>
            </tr>
          ))}
          {employees.length === 0 && (
            <tr>
              <td className="px-3 py-4 text-sm text-gray-500" colSpan={4 + modules.length}>
                No employees yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
