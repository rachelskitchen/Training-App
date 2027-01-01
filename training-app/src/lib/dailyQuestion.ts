import { prisma } from "@/lib/prisma";

// Both restaurants are in Las Vegas, so "today" is a Pacific-time calendar day.
// Override with APP_TIMEZONE if locations in other time zones are added.
export const TIMEZONE = process.env.APP_TIMEZONE ?? "America/Los_Angeles";

/** Today's date in the restaurants' time zone, as "YYYY-MM-DD". */
export function todayLocal(now: Date = new Date()): string {
  // en-CA formats dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

export type Streak = { current: number; best: number; doneToday: boolean };

export type DayAnswer = { date: string; correct: boolean };

/**
 * Streak rules:
 * - The question of the day is optional. Skipping a day (or a day with no
 *   question) doesn't affect the streak at all.
 * - Each employee gets one answer per day.
 * - A correct answer adds 1 to the streak; a wrong answer resets it to 0.
 */
export function computeStreak(answers: DayAnswer[], today: string): Streak {
  const sorted = [...answers]
    .filter((a) => a.date <= today)
    .sort((a, b) => a.date.localeCompare(b.date));

  let best = 0;
  let run = 0;
  for (const a of sorted) {
    run = a.correct ? run + 1 : 0;
    best = Math.max(best, run);
  }

  return {
    current: run,
    best,
    doneToday: sorted.some((a) => a.date === today),
  };
}

export async function getStreak(employeeId: string): Promise<Streak> {
  const answers = await prisma.dailyAnswer.findMany({
    where: { employeeId },
    select: { date: true, correct: true },
  });
  return computeStreak(answers, todayLocal());
}

/** Streaks for many employees at once, keyed by employee id. */
export async function getStreaks(
  employeeIds: string[]
): Promise<Map<string, Streak>> {
  const today = todayLocal();
  const answers = await prisma.dailyAnswer.findMany({
    where: { employeeId: { in: employeeIds } },
    select: { employeeId: true, date: true, correct: true },
  });

  const byEmployee = new Map<string, DayAnswer[]>();
  for (const a of answers) {
    const list = byEmployee.get(a.employeeId) ?? [];
    list.push(a);
    byEmployee.set(a.employeeId, list);
  }

  const result = new Map<string, Streak>();
  for (const id of employeeIds) {
    result.set(id, computeStreak(byEmployee.get(id) ?? [], today));
  }
  return result;
}

export function parseChoices(json: string): string[] {
  try {
    const value = JSON.parse(json);
    return Array.isArray(value) ? value.map(String) : [];
  } catch {
    return [];
  }
}
