"use client";

import { useActionState, useRef, useEffect } from "react";
import { createDailyExercise, type DailyExerciseFormState } from "./actions";

const initialState: DailyExerciseFormState = {};

export function DailyExerciseForm() {
  const [state, formAction, pending] = useActionState(
    createDailyExercise,
    initialState
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
    }
  }, [state.success]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className="flex flex-col gap-3 rounded-xl border border-gray-200 p-4"
    >
      <h2 className="text-sm font-semibold">Schedule a daily exercise</h2>

      <label className="flex flex-col gap-1 text-sm">
        Date
        <input
          type="date"
          name="date"
          required
          className="rounded-lg border border-gray-300 px-3 py-2"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Title (English)
        <input
          name="titleEn"
          required
          className="rounded-lg border border-gray-300 px-3 py-2"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Video link (English)
        <input
          name="videoUrlEn"
          required
          placeholder="https://youtu.be/..."
          className="rounded-lg border border-gray-300 px-3 py-2"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Notes (English) — optional
        <textarea
          name="bodyEn"
          rows={3}
          className="rounded-lg border border-gray-300 px-3 py-2"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Título (Español)
        <input
          name="titleEs"
          required
          className="rounded-lg border border-gray-300 px-3 py-2"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Enlace de video (Español)
        <input
          name="videoUrlEs"
          required
          placeholder="https://youtu.be/..."
          className="rounded-lg border border-gray-300 px-3 py-2"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Notas (Español) — opcional
        <textarea
          name="bodyEs"
          rows={3}
          className="rounded-lg border border-gray-300 px-3 py-2"
        />
      </label>

      {state.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
          Saved. If that date already had an exercise, it was replaced.
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
      >
        {pending ? "Saving…" : "Save"}
      </button>
    </form>
  );
}
