import { prisma } from "@/lib/prisma";
import { ModuleForm } from "./ModuleForm";

export default async function ModulesPage() {
  const modules = await prisma.trainingModule.findMany({
    include: { content: { include: { questions: true } } },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="flex flex-col gap-6">
      <ModuleForm />

      <div className="flex flex-col gap-2">
        <h2 className="text-sm font-semibold">Existing modules</h2>
        <ul className="flex flex-col gap-2">
          {modules.map((m) => (
            <li
              key={m.id}
              className="rounded-xl border border-gray-200 px-4 py-3 text-sm"
            >
              <p className="font-medium">{m.title}</p>
              <p className="text-xs text-gray-500">
                {m.content
                  .map(
                    (c) =>
                      `${c.language === "EN" ? "English" : "Spanish"}: ${c.questions.length} question(s)`
                  )
                  .join(" · ")}
              </p>
            </li>
          ))}
          {modules.length === 0 && (
            <p className="text-sm text-gray-500">No modules added yet.</p>
          )}
        </ul>
      </div>
    </div>
  );
}
