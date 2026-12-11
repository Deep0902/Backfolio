import "server-only";
import { getIronSession } from "iron-session";
import { cookies } from "next/headers";

// Same idea as the iron-session template: { userId, isLoggedIn } kept in a cookie.
// (iron-session always seals its cookie; everything in MongoDB is stored as plain data.)
export const sessionOptions = {
  password: process.env.SESSION_SECRET,
  cookieName: "stocksim-session",
  cookieOptions: { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" },
};

// Login for now: user id and password are both "deep"
export const USERS = { deep: "deep" };

export async function getSession() {
  const session = await getIronSession(await cookies(), sessionOptions);
  session.isLoggedIn ??= false;
  return session;
}

/** Returns the logged-in userId, or null. */
export async function currentUser() {
  const s = await getSession();
  return s.isLoggedIn ? s.userId : null;
}
