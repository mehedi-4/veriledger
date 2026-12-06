import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  revokeCertificateOnChain,
  verifyByCertificateId,
} from "@/lib/blockchain";
import {
  getCertificateRowById,
  getUserById,
  markCertificateRevoked,
} from "@/lib/db";

export async function POST(
  request: Request,
  context: { params: Promise<{ certId: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }
    if (user.role !== "UNIVERSITY" && user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Only the issuing university or admin can revoke certificates." },
        { status: 403 }
      );
    }

    const { certId: rawCertId } = await context.params;
    const normalizedId = decodeURIComponent(rawCertId).trim().toUpperCase();

    // Verify existence, issuer wallet, and current status directly on-chain
    // so deleting a SQLite row cannot block revocation.
    const onChain = await verifyByCertificateId(normalizedId, "ID");
    if (onChain.status === "NOT_FOUND" || !onChain.certificate) {
      return NextResponse.json(
        { error: "Certificate not found on blockchain" },
        { status: 404 }
      );
    }

    const dbUser = getUserById(user.id);
    if (user.role === "UNIVERSITY") {
      const signerWallet = dbUser?.wallet_address?.toLowerCase() || "";
      if (onChain.certificate.issuerWallet.toLowerCase() !== signerWallet) {
        return NextResponse.json(
          { error: "You can only revoke certificates issued by your university." },
          { status: 403 }
        );
      }
    }

    if (onChain.certificate.revoked) {
      return NextResponse.json(
        { error: "Certificate is already revoked." },
        { status: 400 }
      );
    }

    const body = (await request.json().catch(() => ({}))) as {
      reason?: string;
    };
    const reason = body.reason?.trim() || "Revoked by issuing institution";

    const walletIndex = user.role === "ADMIN" ? 0 : dbUser?.wallet_index;
    if (walletIndex === null || walletIndex === undefined) {
      return NextResponse.json(
        { error: "Signer wallet unavailable for this account." },
        { status: 400 }
      );
    }

    const receipt = await revokeCertificateOnChain({
      walletIndex,
      certId: onChain.certificate.certId,
      reason,
    });

    // Update local SQLite cache if the off-chain row still exists
    if (getCertificateRowById(onChain.certificate.certId)) {
      markCertificateRevoked(
        onChain.certificate.certId,
        reason,
        receipt.txHash
      );
    }

    return NextResponse.json({
      ok: true,
      certId: onChain.certificate.certId,
      revokedTxHash: receipt.txHash,
      blockNumber: receipt.blockNumber,
      reason,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Revocation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
