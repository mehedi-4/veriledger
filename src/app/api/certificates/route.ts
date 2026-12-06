import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  ensureChainReady,
  issueCertificateOnChain,
  listOnChainCertificates,
} from "@/lib/blockchain";
import {
  countCertificatesForCode,
  getUserById,
  insertCertificate,
  listCertificatesByStudentEmail,
} from "@/lib/db";
import { generateCertificatePdf } from "@/lib/pdf";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    await ensureChainReady();

    if (user.role === "STUDENT") {
      return NextResponse.json({
        certificates: listCertificatesByStudentEmail(user.email),
      });
    }
    if (user.role === "UNIVERSITY") {
      const certificates = await listOnChainCertificates(
        user.walletAddress ?? undefined
      );
      return NextResponse.json({ certificates });
    }
    if (user.role === "ADMIN") {
      const certificates = await listOnChainCertificates();
      return NextResponse.json({ certificates });
    }

    return NextResponse.json(
      { error: "Verifiers cannot browse all student certificates; use verification lookup." },
      { status: 403 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load certificates";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    if (user.role !== "UNIVERSITY") {
      return NextResponse.json(
        { error: "Only authorized university accounts can issue certificates." },
        { status: 403 }
      );
    }

    const dbUser = getUserById(user.id);
    if (!dbUser || dbUser.authorized !== 1 || dbUser.wallet_index === null || !dbUser.wallet_address) {
      return NextResponse.json(
        {
          error:
            "This university account is pending on-chain authorization by the Registry Admin.",
        },
        { status: 403 }
      );
    }

    const body = (await request.json()) as {
      studentName?: string;
      studentEmail?: string;
      studentRollId?: string;
      degreeTitle?: string;
      department?: string;
      gradeOrHonors?: string;
      issueDate?: string;
    };

    const studentName = body.studentName?.trim() || "";
    const studentEmail = body.studentEmail?.trim().toLowerCase() || "";
    const studentRollId = body.studentRollId?.trim() || "";
    const degreeTitle = body.degreeTitle?.trim() || "";
    const department = body.department?.trim() || "";
    const gradeOrHonors = body.gradeOrHonors?.trim() || "";
    const issueDate =
      body.issueDate?.trim() || new Date().toISOString().slice(0, 10);

    if (
      !studentName ||
      !studentEmail ||
      !studentRollId ||
      !degreeTitle ||
      !department ||
      !gradeOrHonors
    ) {
      return NextResponse.json(
        { error: "All student and credential fields are required." },
        { status: 400 }
      );
    }

    await ensureChainReady();

    const uniCode = (dbUser.university_code || "UNI").toUpperCase();
    const year = issueDate.slice(0, 4) || String(new Date().getFullYear());
    const seq = String(countCertificatesForCode(uniCode) + 1).padStart(4, "0");
    const suffix = crypto.randomBytes(2).toString("hex").toUpperCase();
    const certId = `CERT-${year}-${uniCode}-${seq}${suffix}`;

    const origin = new URL(request.url).origin;

    const { pdfHash, pdfPath } = await generateCertificatePdf({
      certId,
      universityName: dbUser.organization,
      universityCode: uniCode,
      universityCountry: dbUser.university_country || "International",
      issuerWallet: dbUser.wallet_address,
      studentName,
      studentRollId,
      degreeTitle,
      department,
      gradeOrHonors,
      issueDate,
      baseUrl: origin,
    });

    const chainReceipt = await issueCertificateOnChain({
      walletIndex: dbUser.wallet_index,
      certId,
      pdfHash,
      studentName,
      studentEmail,
      studentRollId,
      degreeTitle,
      department,
      gradeOrHonors,
      issueDate,
    });

    insertCertificate({
      certId,
      pdfHash,
      issuerUserId: dbUser.id,
      issuerWallet: dbUser.wallet_address,
      universityName: dbUser.organization,
      universityCode: uniCode,
      studentName,
      studentEmail,
      studentRollId,
      degreeTitle,
      department,
      gradeOrHonors,
      issueDate,
      txHash: chainReceipt.txHash,
      blockNumber: chainReceipt.blockNumber,
      contractAddress: chainReceipt.contractAddress,
      pdfPath,
    });

    return NextResponse.json(
      {
        certificate: {
          certId,
          pdfHash,
          issuerUserId: dbUser.id,
          issuerWallet: dbUser.wallet_address,
          universityName: dbUser.organization,
          universityCode: uniCode,
          studentName,
          studentEmail,
          studentRollId,
          degreeTitle,
          department,
          gradeOrHonors,
          issueDate,
          txHash: chainReceipt.txHash,
          blockNumber: chainReceipt.blockNumber,
          contractAddress: chainReceipt.contractAddress,
          revoked: false,
          revokeReason: "",
          revokedTxHash: "",
          createdAt: new Date().toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Certificate issuance failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
