import { NextResponse } from "next/server";
import { getSession, USERS } from "@/lib/session";

// POST /api/auth/login  { userId, password }
export async function POST(request) {
  const { userId = "", password = "" } = await request.json().catch(() => ({}));
  if (USERS[userId] === undefined || USERS[userId] !== password)
    return NextResponse.json({ error: "Invalid user ID or password" }, { status: 401 });

  const session = await getSession();
  session.userId = userId;
  session.isLoggedIn = true;
  await session.save();
  return NextResponse.json({ userId });
}
