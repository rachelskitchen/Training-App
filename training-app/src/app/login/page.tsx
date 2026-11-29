"use client";

import Image from "next/image";
import { useActionState } from "react";
import { login, type LoginState } from "./actions";

const initialState: LoginState = {};

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(login, initialState);

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-6 px-6 py-10">
      <div className="text-center">
        <Image
          src="/rk-logo.png"
          alt="Rachel's Kitchen"
          width={140}
          height={154}
          className="mx-auto mb-2 h-auto w-[140px]"
          priority
        />
        <h1 className="text-2xl font-semibold">Rachel's Kitchen Training</h1>
        <p className="mt-1 text-sm text-gray-500">Sign in to continue</p>
      </div>

      <form action={formAction} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium">Email</span>
          <input
            type="email"
            name="email"
            required
            autoComplete="username"
            inputMode="email"
            className="rounded-lg border border-gray-300 px-4 py-3 text-base"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium">PIN</span>
          <input
            type="password"
            name="pin"
            required
            inputMode="numeric"
            autoComplete="current-password"
            className="rounded-lg border border-gray-300 px-4 py-3 text-base"
          />
        </label>

        {state.error && (
          <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">
            {state.error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="mt-2 rounded-lg bg-brand px-4 py-3 text-base font-medium text-white disabled:opacity-60"
        >
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}
