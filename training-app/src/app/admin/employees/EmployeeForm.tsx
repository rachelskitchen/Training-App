"use client";

import { useActionState, useRef, useEffect } from "react";
import { createEmployee, type EmployeeFormState } from "./actions";

const initialState: EmployeeFormState = {};

export function EmployeeForm({
  restaurants,
}: {
  restaurants: { id: string; name: string }[];
}) {
  const [state, formAction, pending] = useActionState(
    createEmployee,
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
      <h2 className="text-sm font-semibold">Add an employee</h2>

      <label className="flex flex-col gap-1 text-sm">
        Name
        <input
          name="name"
          required
          className="rounded-lg border border-gray-300 px-3 py-2"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Email
        <input
          type="email"
          name="email"
          required
          className="rounded-lg border border-gray-300 px-3 py-2"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        PIN (4–6 digits)
        <input
          name="pin"
          inputMode="numeric"
          required
          className="rounded-lg border border-gray-300 px-3 py-2"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Restaurant
        <select
          name="restaurantId"
          required
          className="rounded-lg border border-gray-300 px-3 py-2"
        >
          {restaurants.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Role
        <select
          name="role"
          defaultValue="EMPLOYEE"
          className="rounded-lg border border-gray-300 px-3 py-2"
        >
          <option value="EMPLOYEE">Employee</option>
          <option value="ADMIN">Manager / head office (admin)</option>
        </select>
      </label>

      {state.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
          Employee added.
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
      >
        {pending ? "Adding…" : "Add employee"}
      </button>
    </form>
  );
}
