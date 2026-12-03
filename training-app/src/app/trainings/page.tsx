import { requireEmployee } from "@/lib/auth";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { TopBar } from "@/components/TopBar";

export default async function TrainingsPage() {
  const employee = await requireEmployee();
  const session = await getSession();
  const language = session.language ?? "EN";

  const modules = await prisma.trainingModule.findMany({
    include: {
      content: { where: { language } },
      attempts: { where: { employeeId: employee.id } },
    },
    orderBy: [{ category: "asc" }, { order: "asc" }, { createdAt: "asc" }],
  });

  const grouped = new Map<string, typeof modules>();
  for (const m of modules) {
    const list = grouped.get(m.category) ?? [];
    list.push(m);
    grouped.set(m.category, list);
  }

  return (
    <main className="mx-auto min-h-dvh max-w-sm">
      <TopBar
        title="Your Trainings"
        language={language}
        name={employee.name}
        backHref="/home"
      />

      <div className="flex flex-col gap-5 p-4">
        {[...grouped.entries()].map(([category, items]) => (
          <div key={category} className="flex flex-col gap-3">
            <h2 className="text-sm font-semibold uppercase text-gray-500">
              {category}
            </h2>
            <ul className="flex flex-col gap-3">
              {items.map((module) => {
                const hasContent = module.content.length > 0;
                const passed = module.attempts.some((a) => a.passed);
                const attempted = module.attempts.length > 0;

                return (
                  <li key={module.id}>
                    <a
                      href={hasContent ? `/trainings/${module.id}` : "#"}
                      aria-disabled={!hasContent}
                      className={`flex items-center justify-between rounded-xl border border-gray-200 px-4 py-4 ${
                        hasContent ? "" : "pointer-events-none opacity-50"
                      }`}
                    >
                      <span className="text-base font-medium">{module.title}</span>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          passed
                            ? "bg-green-100 text-green-700"
                            : attempted
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {passed ? "Passed" : attempted ? "Retake needed" : "Not started"}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}

        {modules.length === 0 && (
          <p className="px-2 py-6 text-center text-sm text-gray-500">
            No trainings have been added yet.
          </p>
        )}
      </div>
    </main>
  );
}
