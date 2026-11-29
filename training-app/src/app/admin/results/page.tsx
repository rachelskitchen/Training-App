import { prisma } from "@/lib/prisma";

export default async function ResultsPage() {
  const [employees, modules] = await Promise.all([
    prisma.employee.findMany({
      where: { role: "EMPLOYEE" },
      include: {
        restaurant: true,
        attempts: true,
      },
      orderBy: { name: "asc" },
    }),
    prisma.trainingModule.findMany({ orderBy: { createdAt: "asc" } }),
  ]);

  function statusFor(employeeId: string, moduleId: string, attempts: { employeeId: string; moduleId: string; passed: boolean }[]) {
    const relevant = attempts.filter(
      (a) => a.employeeId === employeeId && a.moduleId === moduleId
    );
    if (relevant.length === 0) return "Not started";
    return relevant.some((a) => a.passed) ? "Passed" : "Retake needed";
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
            </tr>
          ))}
          {employees.length === 0 && (
            <tr>
              <td className="px-3 py-4 text-sm text-gray-500" colSpan={2 + modules.length}>
                No employees yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
