import { NextResponse } from "next/server";
import { getSession, authEnabled } from "@/lib/session";

// POST /api/auth/logout
export async function POST() {
  if (authEnabled) (await getSession()).destroy();
  return NextResponse.json({ ok: true });
}
