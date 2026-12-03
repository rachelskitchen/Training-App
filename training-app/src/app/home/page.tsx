import { requireEmployee } from "@/lib/auth";
import { getSession } from "@/lib/session";
import { TopBar } from "@/components/TopBar";

const copy = {
  EN: {
    title: "Home",
    trainingTitle: "Trainings",
    trainingSubtitle: "Videos and tests for your role",
    dailyTitle: "Daily Exercise",
    dailySubtitle: "A short 2-minute refresher before your shift",
  },
  ES: {
    title: "Inicio",
    trainingTitle: "Capacitaciones",
    trainingSubtitle: "Videos y pruebas para tu puesto",
    dailyTitle: "Ejercicio Diario",
    dailySubtitle: "Un repaso corto de 2 minutos antes de tu turno",
  },
} as const;

export default async function HomePage() {
  const employee = await requireEmployee();
  const session = await getSession();
  const language = session.language ?? "EN";
  const t = copy[language];

  return (
    <main className="mx-auto min-h-dvh max-w-sm">
      <TopBar title={t.title} language={language} name={employee.name} />

      <div className="flex flex-col gap-4 p-4">
        <a
          href="/trainings"
          className="flex flex-col gap-1 rounded-xl border border-gray-200 px-5 py-6"
        >
          <span className="text-lg font-semibold">{t.trainingTitle}</span>
          <span className="text-sm text-gray-500">{t.trainingSubtitle}</span>
        </a>

        <a
          href="/daily"
          className="flex flex-col gap-1 rounded-xl border border-brand bg-brand-light px-5 py-6"
        >
          <span className="text-lg font-semibold text-brand-dark">
            {t.dailyTitle}
          </span>
          <span className="text-sm text-gray-600">{t.dailySubtitle}</span>
        </a>
      </div>
    </main>
  );
}
