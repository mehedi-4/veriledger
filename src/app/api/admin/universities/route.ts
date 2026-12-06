import crypto from "node:crypto";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getCurrentUser } from "@/lib/auth";
import {
  ensureChainReady,
  registerUniversityOnChain,
  setUniversityAuthOnChain,
} from "@/lib/blockchain";
import {
  getNextAvailableUniversityWalletIndex,
  getUserByEmail,
  getUserById,
  insertUser,
  listUsersByRole,
  updateUniversityAuthorization,
} from "@/lib/db";
import { DEMO_PASSWORD } from "@/lib/seed";
import { getHardhatAddress } from "@/lib/wallets";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    if (user.role !== "ADMIN") {
      return NextResponse.json({ error: "Admin role required" }, { status: 403 });
    }

    await ensureChainReady();
    const universities = listUsersByRole("UNIVERSITY");
    return NextResponse.json({ universities });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load universities";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    if (user.role !== "ADMIN") {
      return NextResponse.json({ error: "Admin role required" }, { status: 403 });
    }

    const body = (await request.json()) as {
      action: "CREATE" | "TOGGLE_AUTH";
      userId?: string;
      authorized?: boolean;
      name?: string;
      email?: string;
      organization?: string;
      universityCode?: string;
      universityCountry?: string;
      password?: string;
    };

    await ensureChainReady();

    if (body.action === "TOGGLE_AUTH") {
      if (!body.userId || typeof body.authorized !== "boolean") {
        return NextResponse.json(
          { error: "userId and authorized boolean are required." },
          { status: 400 }
        );
      }

      const target = getUserById(body.userId);
      if (!target || target.role !== "UNIVERSITY") {
        return NextResponse.json({ error: "University account not found." }, { status: 404 });
      }

      let walletAddress = target.wallet_address;
      let walletIndex = target.wallet_index;

      if (!walletAddress || walletIndex === null) {
        walletIndex = getNextAvailableUniversityWalletIndex();
        walletAddress = getHardhatAddress(walletIndex);
      }

      const receipt = body.authorized
        ? await registerUniversityOnChain({
            walletAddress,
            name: target.organization,
            code: target.university_code || "UNI",
            country: target.university_country || "International",
          })
        : await setUniversityAuthOnChain({
            walletAddress,
            authorized: false,
          });

      updateUniversityAuthorization(
        target.id,
        body.authorized,
        walletAddress,
        walletIndex
      );

      return NextResponse.json({
        ok: true,
        txHash: receipt.txHash,
        blockNumber: receipt.blockNumber,
      });
    }

    if (body.action === "CREATE") {
      const organization = body.organization?.trim() || "";
      const email = body.email?.trim().toLowerCase() || "";
      const name = body.name?.trim() || `${organization} Registrar`;
      const universityCode = (body.universityCode?.trim() || "").toUpperCase();
      const universityCountry = body.universityCountry?.trim() || "International";
      const password = body.password || DEMO_PASSWORD;

      if (!organization || !email || !universityCode) {
        return NextResponse.json(
          { error: "University name, code, and registrar email are required." },
          { status: 400 }
        );
      }

      if (getUserByEmail(email)) {
        return NextResponse.json(
          { error: "An account with this email already exists." },
          { status: 409 }
        );
      }

      const walletIndex = getNextAvailableUniversityWalletIndex();
      const walletAddress = getHardhatAddress(walletIndex);

      const receipt = await registerUniversityOnChain({
        walletAddress,
        name: organization,
        code: universityCode,
        country: universityCountry,
      });

      const created = insertUser({
        id: `usr-uni-${crypto.randomUUID().slice(0, 8)}`,
        name,
        email,
        password_hash: bcrypt.hashSync(password, 10),
        role: "UNIVERSITY",
        organization,
        verifier_type: null,
        university_code: universityCode,
        university_country: universityCountry,
        wallet_address: walletAddress,
        wallet_index: walletIndex,
        authorized: 1,
      });

      return NextResponse.json(
        {
          university: created,
          txHash: receipt.txHash,
          blockNumber: receipt.blockNumber,
        },
        { status: 201 }
      );
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "University admin update failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
