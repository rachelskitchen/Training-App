"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { verifyPin } from "@/lib/auth";
import { getSession } from "@/lib/session";

export type LoginState = { error?: string };

export async function login(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const pin = String(formData.get("pin") ?? "").trim();

  if (!email || !pin) {
    return { error: "Enter your email and PIN." };
  }

  const employee = await prisma.employee.findUnique({ where: { email } });
  if (!employee || !(await verifyPin(pin, employee.pinHash))) {
    return { error: "That email and PIN don't match our records." };
  }

  const session = await getSession();
  session.employeeId = employee.id;
  session.role = employee.role;
  await session.save();

  redirect(employee.role === "ADMIN" ? "/admin" : "/trainings");
}

export async function logout() {
  const session = await getSession();
  session.destroy();
  redirect("/login");
}
