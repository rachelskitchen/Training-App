import { getIronSession, type IronSession } from "iron-session";
import { cookies } from "next/headers";

export type SessionData = {
  employeeId?: string;
  role?: "EMPLOYEE" | "ADMIN";
  language?: "EN" | "ES";
};

const sessionSecret = process.env.SESSION_SECRET;
if (!sessionSecret || sessionSecret.length < 32) {
  throw new Error(
    "SESSION_SECRET must be set in .env to a random string of 32+ characters"
  );
}

export const sessionOptions = {
  password: sessionSecret,
  cookieName: "training-app-session",
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
  },
};

export async function getSession(): Promise<IronSession<SessionData>> {
  return getIronSession<SessionData>(await cookies(), sessionOptions);
}
