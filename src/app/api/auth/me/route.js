import { NextResponse } from "next/server";
import { currentUser } from "@/lib/session";

// GET /api/auth/me -> { userId } (null when signed out)
export async function GET() {
  return NextResponse.json({ userId: await currentUser() });
}
