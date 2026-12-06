import { NextResponse } from "next/server";
import { clearSessionCookie, getCurrentUser } from "@/lib/auth";
import { seedDemoUsersIfNeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function GET() {
  seedDemoUsersIfNeeded();
  const user = await getCurrentUser();
  return NextResponse.json({ user });
}

export async function POST() {
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
