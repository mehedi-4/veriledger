import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { setSessionCookie } from "@/lib/auth";
import { getUserByEmail, toPublicUser } from "@/lib/db";
import { seedDemoUsersIfNeeded } from "@/lib/seed";

export async function POST(request: Request) {
  try {
    seedDemoUsersIfNeeded();
    const body = (await request.json()) as {
      email?: string;
      password?: string;
    };

    const email = body.email?.trim() || "";
    const password = body.password || "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const row = getUserByEmail(email);
    if (!row || !bcrypt.compareSync(password, row.password_hash)) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const user = toPublicUser(row);
    await setSessionCookie(user);
    return NextResponse.json({ user });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Login failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
