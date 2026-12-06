import crypto from "node:crypto";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { setSessionCookie } from "@/lib/auth";
import {
  getNextAvailableUniversityWalletIndex,
  getUserByEmail,
  insertUser,
} from "@/lib/db";
import { seedDemoUsersIfNeeded } from "@/lib/seed";
import { getHardhatAddress } from "@/lib/wallets";
import type { UserRole, VerifierType } from "@/lib/types";

export async function POST(request: Request) {
  try {
    seedDemoUsersIfNeeded();
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      password?: string;
      role?: UserRole;
      organization?: string;
      verifierType?: VerifierType;
      universityCode?: string;
      universityCountry?: string;
    };

    const name = body.name?.trim() || "";
    const email = body.email?.trim().toLowerCase() || "";
    const password = body.password || "";
    const role = body.role;

    if (!name || !email || !password || !role) {
      return NextResponse.json(
        { error: "Name, email, password, and account role are required." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }

    if (!["STUDENT", "VERIFIER", "UNIVERSITY"].includes(role)) {
      return NextResponse.json(
        { error: "Unsupported registration role." },
        { status: 400 }
      );
    }

    if (getUserByEmail(email)) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const organization =
      body.organization?.trim() ||
      (role === "STUDENT" ? "Independent Learner" : name);

    let walletIndex: number | null = null;
    let walletAddress: string | null = null;
    let authorized = 1;
    let universityCode: string | null = null;
    let universityCountry: string | null = null;
    let verifierType: VerifierType | null = null;

    if (role === "UNIVERSITY") {
      walletIndex = getNextAvailableUniversityWalletIndex();
      walletAddress = getHardhatAddress(walletIndex);
      // Newly registered universities start pending until Governance Admin authorizes them on-chain
      authorized = 0;
      universityCode = (
        body.universityCode?.trim() ||
        organization
          .split(/\s+/)
          .map((w) => w[0])
          .join("")
          .slice(0, 5)
      ).toUpperCase();
      universityCountry = body.universityCountry?.trim() || "International";
    } else if (role === "VERIFIER") {
      verifierType =
        body.verifierType === "HIGHER_EDUCATION"
          ? "HIGHER_EDUCATION"
          : "EMPLOYER";
    }

    const id = `usr-${role.toLowerCase()}-${crypto.randomUUID().slice(0, 8)}`;
    const passwordHash = bcrypt.hashSync(password, 10);

    const user = insertUser({
      id,
      name,
      email,
      password_hash: passwordHash,
      role,
      organization,
      verifier_type: verifierType,
      university_code: universityCode,
      university_country: universityCountry,
      wallet_address: walletAddress,
      wallet_index: walletIndex,
      authorized,
    });

    await setSessionCookie(user);
    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Registration failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
