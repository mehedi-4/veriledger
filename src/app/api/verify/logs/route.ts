import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { listVerificationLogs } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const logs =
      user.role === "ADMIN"
        ? listVerificationLogs()
        : listVerificationLogs(user.id);

    return NextResponse.json({ logs });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load verification logs";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
