import "server-only";
import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { dbEnabled } from "./db";

// Same idea as the iron-session template: { userId, isLoggedIn } kept in a cookie.
// (iron-session always seals its cookie; everything in MongoDB is stored as plain data.)
export const sessionOptions = {
  password: process.env.SESSION_SECRET,
  cookieName: "stocksim-session",
  cookieOptions: { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" },
};

// Sign-in needs both MongoDB and a session secret (iron-session requires 32+ chars).
export const authEnabled = dbEnabled && (process.env.SESSION_SECRET?.length ?? 0) >= 32;

// Login for now: user id and password are both "deep"
export const USERS = { deep: "deep" };

export async function getSession() {
  const session = await getIronSession(await cookies(), sessionOptions);
  session.isLoggedIn ??= false;
  return session;
}

/** Returns the logged-in userId, or null (always null when sign-in is disabled). */
export async function currentUser() {
  if (!authEnabled) return null;
  try {
    const s = await getSession();
    return s.isLoggedIn ? s.userId : null;
  } catch {
    return null;
  }
}
