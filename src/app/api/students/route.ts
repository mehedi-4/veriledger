import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { listUsersByRole } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  if (user.role !== "UNIVERSITY" && user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const students = listUsersByRole("STUDENT").map((s) => ({
    id: s.id,
    name: s.name,
    email: s.email,
    organization: s.organization,
  }));

  return NextResponse.json({ students });
}
