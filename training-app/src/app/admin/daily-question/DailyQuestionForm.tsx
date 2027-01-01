"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import { createDailyQuestion, type DailyFormState } from "./actions";

const initialState: DailyFormState = {};

function LanguageFields({
  prefix,
  label,
  placeholder,
}: {
  prefix: "en" | "es";
  label: string;
  placeholder: string;
}) {
  return (
    <fieldset className="flex flex-col gap-2 rounded-lg border border-gray-200 p-3">
      <legend className="px-1 text-sm font-semibold">{label}</legend>
      <input
        name={`${prefix}-text`}
        required
        placeholder={placeholder}
        className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
      />
      <p className="text-xs text-gray-500">
        Fill in 2–4 choices and select the correct one.
      </p>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="flex items-center gap-2">
          <input
            type="radio"
            name={`${prefix}-correct`}
            value={i}
            aria-label={`Choice ${i + 1} is correct`}
            className="accent-brand"
          />
          <input
            name={`${prefix}-choice-${i}`}
            placeholder={`Choice ${i + 1}`}
            className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />
        </div>
      ))}
    </fieldset>
  );
}

export function DailyQuestionForm({
  defaultDate,
  minDate,
}: {
  defaultDate: string;
  minDate: string;
}) {
  const [state, formAction, pending] = useActionState(
    createDailyQuestion,
    initialState
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) formRef.current?.reset();
  }, [state]);

  return (
    <form
      ref={formRef}
      // Submitting via onSubmit (not `action`) stops React from clearing the
      // form automatically, so a validation error doesn't wipe what was typed.
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => formAction(data));
      }}
      className="flex flex-col gap-3 rounded-xl border border-gray-200 p-4"
    >
      <h2 className="text-sm font-semibold">Add a question of the day</h2>

      <label className="flex flex-col gap-1 text-sm">
        Date
        <input
          type="date"
          name="date"
          required
          min={minDate}
          defaultValue={defaultDate}
          key={defaultDate}
          className="rounded-lg border border-gray-300 px-3 py-2"
        />
      </label>

      <LanguageFields prefix="en" label="English" placeholder="Question in English" />
      <LanguageFields prefix="es" label="Español" placeholder="Pregunta en español" />

      {state.error && !pending && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}
      {state.success && !pending && (
        <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
          {state.success}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
      >
        {pending ? "Saving…" : "Save question"}
      </button>
    </form>
  );
}
