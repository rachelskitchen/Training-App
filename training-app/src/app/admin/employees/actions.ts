"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { hashPin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export type EmployeeFormState = { error?: string; success?: boolean };

export async function createEmployee(
  _prevState: EmployeeFormState,
  formData: FormData
): Promise<EmployeeFormState> {
  await requireAdmin();

  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const pin = String(formData.get("pin") ?? "").trim();
  const restaurantId = String(formData.get("restaurantId") ?? "");
  const role = formData.get("role") === "ADMIN" ? "ADMIN" : "EMPLOYEE";

  if (!name || !email || !pin || !restaurantId) {
    return { error: "All fields are required." };
  }
  if (!/^\d{4,6}$/.test(pin)) {
    return { error: "PIN must be 4–6 digits." };
  }

  const existing = await prisma.employee.findUnique({ where: { email } });
  if (existing) {
    return { error: "An employee with that email already exists." };
  }

  await prisma.employee.create({
    data: {
      name,
      email,
      pinHash: await hashPin(pin),
      restaurantId,
      role,
    },
  });

  revalidatePath("/admin/employees");
  return { success: true };
}

export async function resetPin(
  _prevState: EmployeeFormState,
  formData: FormData
): Promise<EmployeeFormState> {
  await requireAdmin();

  const employeeId = String(formData.get("employeeId") ?? "");
  const pin = String(formData.get("pin") ?? "").trim();

  if (!/^\d{4,6}$/.test(pin)) {
    return { error: "PIN must be 4–6 digits." };
  }

  await prisma.employee.update({
    where: { id: employeeId },
    data: { pinHash: await hashPin(pin) },
  });

  revalidatePath("/admin/employees");
  return { success: true };
}
