"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/session";

export async function setLanguage(formData: FormData) {
  const language = formData.get("language") === "ES" ? "ES" : "EN";
  const session = await getSession();
  session.language = language;
  await session.save();
  revalidatePath("/", "layout");
}
