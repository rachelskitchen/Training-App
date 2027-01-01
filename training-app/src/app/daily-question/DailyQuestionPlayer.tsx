"use client";

import { useState, useTransition } from "react";
import { answerDailyQuestion, type DailyResult } from "./actions";

export function StreakBadge({ label }: { label: string }) {
  return (
    <p className="self-start rounded-full bg-orange-50 px-3 py-1 text-sm font-semibold text-orange-700">
      🔥 {label}
    </p>
  );
}

const TEXT = {
  EN: {
    streakLabel: (n: number) => `${n}-day streak`,
    oneTry: "You get one try. A right answer adds to your streak; a wrong answer starts it over.",
    check: "Submit answer",
    checking: "Checking…",
    right: "Correct!",
    wrong: "Incorrect",
    back: "Back to Daily Exercise",
  },
  ES: {
    streakLabel: (n: number) => `Racha de ${n} ${n === 1 ? "día" : "días"}`,
    oneTry: "Tienes un solo intento. Una respuesta correcta suma a tu racha; una incorrecta la reinicia.",
    check: "Enviar respuesta",
    checking: "Revisando…",
    right: "¡Correcto!",
    wrong: "Incorrecto",
    back: "Volver al Ejercicio Diario",
  },
};

export function DailyQuestionPlayer({
  questionId,
  text,
  choices,
  language,
  initialStreak,
}: {
  questionId: string;
  text: string;
  choices: string[];
  language: "EN" | "ES";
  initialStreak: number;
}) {
  const t = TEXT[language];
  const [chosen, setChosen] = useState<number | null>(null);
  const [result, setResult] = useState<Extract<DailyResult, { ok: true }> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit() {
    if (chosen === null) return;
    setError(null);
    startTransition(async () => {
      const res = await answerDailyQuestion(questionId, chosen);
      if (res.ok) setResult(res);
      else setError(res.error);
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <StreakBadge label={t.streakLabel(result ? result.streak : initialStreak)} />

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-base font-medium">{text}</legend>
        {choices.map((choice, i) => {
          const isRight = result !== null && i === result.correctIndex;
          const isWrongPick = result !== null && !result.correct && i === chosen;
          return (
            <label
              key={i}
              className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-sm ${
                isRight
                  ? "border-green-400 bg-green-50"
                  : isWrongPick
                    ? "border-red-400 bg-red-50"
                    : "border-gray-200"
              }`}
            >
              <input
                type="radio"
                name="daily-choice"
                disabled={result !== null || pending}
                checked={chosen === i}
                className="accent-brand"
                onChange={() => setChosen(i)}
              />
              {choice}
            </label>
          );
        })}
      </fieldset>

      {error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-center text-sm text-red-700">
          {error}
        </p>
      )}

      {result ? (
        <div className="flex flex-col gap-3">
          <p
            className={`rounded-lg px-4 py-3 text-center text-sm font-medium ${
              result.correct
                ? "bg-green-100 text-green-700"
                : "bg-yellow-100 text-yellow-800"
            }`}
          >
            {result.correct ? t.right : t.wrong}
          </p>
          <a
            href="/daily"
            className="rounded-lg border border-gray-300 px-4 py-3 text-center text-base font-medium"
          >
            {t.back}
          </a>
        </div>
      ) : (
        <>
          <p className="text-xs text-gray-500">{t.oneTry}</p>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={chosen === null || pending}
            className="rounded-lg bg-brand px-4 py-3 text-base font-medium text-white disabled:opacity-50"
          >
            {pending ? t.checking : t.check}
          </button>
        </>
      )}
    </div>
  );
}
