import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function hashPin(pin: string): Promise<string> {
  return bcrypt.hash(pin, 10);
}

export async function verifyPin(pin: string, hash: string): Promise<boolean> {
  return bcrypt.compare(pin, hash);
}

export async function requireEmployee() {
  const session = await getSession();
  if (!session.employeeId) {
    redirect("/login");
  }
  const employee = await prisma.employee.findUnique({
    where: { id: session.employeeId },
    include: { restaurant: true },
  });
  if (!employee) {
    redirect("/login");
  }
  return employee;
}

export async function requireAdmin() {
  const employee = await requireEmployee();
  if (employee.role !== "ADMIN") {
    redirect("/trainings");
  }
  return employee;
}
