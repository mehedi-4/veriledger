import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { verifyByCertificateId } from "@/lib/blockchain";
import { insertVerificationLog } from "@/lib/db";
import { extractCertIdFromInput } from "@/lib/qr-parse";
import type { VerificationMethod } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Please sign in with your verifier profile to verify certificates." },
        { status: 401 }
      );
    }

    const body = (await request.json()) as {
      input?: string;
      method?: VerificationMethod;
    };

    const rawInput = body.input?.trim() || "";
    if (!rawInput) {
      return NextResponse.json(
        { error: "Certificate ID or QR payload is required." },
        { status: 400 }
      );
    }

    const method: VerificationMethod = body.method === "QR" ? "QR" : "ID";
    const parsedCertId = extractCertIdFromInput(rawInput);

    const result = await verifyByCertificateId(parsedCertId, method);

    insertVerificationLog({
      id: `log-${crypto.randomUUID().slice(0, 10)}`,
      verifierUserId: user.id,
      verifierName: user.name,
      verifierOrg: user.organization,
      verifierType: user.verifierType,
      method,
      queryInput: parsedCertId,
      matchedCertId: result.certificate?.certId ?? null,
      uploadedPdfHash: null,
      status: result.status,
      summary: result.message,
    });

    return NextResponse.json({ result });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Verification lookup failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
