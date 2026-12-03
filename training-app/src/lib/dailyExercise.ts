import { prisma } from "@/lib/prisma";

export function startOfToday() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

export function endOfToday() {
  const start = startOfToday();
  return new Date(start.getTime() + 24 * 60 * 60 * 1000);
}

export async function getCurrentDailyExercise() {
  return prisma.dailyExercise.findFirst({
    where: { date: { lt: endOfToday() } },
    orderBy: { date: "desc" },
  });
}
