import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";

// POST /api/auth/logout
export async function POST() {
  const session = await getSession();
  session.destroy();
  return NextResponse.json({ ok: true });
}
