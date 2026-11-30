"use client";

import { useActionState, useState } from "react";
import { resetPin, type EmployeeFormState } from "./actions";

const initialState: EmployeeFormState = {};

export function ResetPinForm({ employeeId }: { employeeId: string }) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(resetPin, initialState);

  if (state.success && open) {
    setOpen(false);
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-xs text-brand"
      >
        Reset PIN
      </button>
    );
  }

  return (
    <form action={formAction} className="flex items-center gap-2">
      <input type="hidden" name="employeeId" value={employeeId} />
      <input
        name="pin"
        placeholder="New PIN"
        inputMode="numeric"
        maxLength={6}
        required
        className="w-20 rounded-lg border border-gray-300 px-2 py-1 text-xs"
      />
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-brand px-2 py-1 text-xs font-medium text-white disabled:opacity-60"
      >
        {pending ? "Saving…" : "Save"}
      </button>
      <button
        type="button"
        onClick={() => setOpen(false)}
        className="text-xs text-gray-500"
      >
        Cancel
      </button>
      {state.error && <span className="text-xs text-red-600">{state.error}</span>}
    </form>
  );
}
