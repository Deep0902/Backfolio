import { NextResponse } from "next/server";
import { getSession, USERS, authEnabled } from "@/lib/session";

// POST /api/auth/login  { userId, password }
export async function POST(request) {
  if (!authEnabled) return NextResponse.json({ error: "Sign-in is not available." }, { status: 503 });
  const { userId = "", password = "" } = await request.json().catch(() => ({}));
  if (USERS[userId] === undefined || USERS[userId] !== password)
    return NextResponse.json({ error: "Invalid user ID or password" }, { status: 401 });

  const session = await getSession();
  session.userId = userId;
  session.isLoggedIn = true;
  await session.save();
  return NextResponse.json({ userId });
}
