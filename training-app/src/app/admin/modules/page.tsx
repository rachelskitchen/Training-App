import { prisma } from "@/lib/prisma";
import { ModuleForm } from "./ModuleForm";

export default async function ModulesPage() {
  const modules = await prisma.trainingModule.findMany({
    include: { content: { include: { questions: true, videos: true, images: true } } },
    orderBy: [{ category: "asc" }, { order: "asc" }, { createdAt: "asc" }],
  });

  const categories = [...new Set(modules.map((m) => m.category))];

  const grouped = new Map<string, typeof modules>();
  for (const m of modules) {
    const list = grouped.get(m.category) ?? [];
    list.push(m);
    grouped.set(m.category, list);
  }

  return (
    <div className="flex flex-col gap-6">
      <ModuleForm existingCategories={categories} />

      <div className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold">Existing modules</h2>
        {[...grouped.entries()].map(([category, items]) => (
          <div key={category} className="flex flex-col gap-2">
            <h3 className="text-xs font-semibold uppercase text-gray-500">
              {category}
            </h3>
            <ul className="flex flex-col gap-2">
              {items.map((m) => (
                <li
                  key={m.id}
                  className="rounded-xl border border-gray-200 px-4 py-3 text-sm"
                >
                  <p className="font-medium">{m.title}</p>
                  <p className="text-xs text-gray-500">
                    {m.content
                      .map((c) => {
                        const parts = [];
                        if (c.readingContent) parts.push("reading");
                        if (c.images.length > 0) parts.push(`${c.images.length} image(s)`);
                        if (c.videos.length > 0) parts.push(`${c.videos.length} video(s)`);
                        return `${c.language === "EN" ? "English" : "Spanish"}: ${parts.join(", ")}, ${c.questions.length} question(s)`;
                      })
                      .join(" · ")}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ))}
        {modules.length === 0 && (
          <p className="text-sm text-gray-500">No modules added yet.</p>
        )}
      </div>
    </div>
  );
}
