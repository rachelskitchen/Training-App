"use server";

import { revalidatePath } from "next/cache";
import { requireEmployee } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function markDailyExerciseDone(dailyExerciseId: string) {
  const employee = await requireEmployee();

  await prisma.dailyExerciseCompletion.upsert({
    where: {
      employeeId_dailyExerciseId: { employeeId: employee.id, dailyExerciseId },
    },
    create: { employeeId: employee.id, dailyExerciseId },
    update: {},
  });

  revalidatePath("/daily");
  revalidatePath("/admin/results");
}
