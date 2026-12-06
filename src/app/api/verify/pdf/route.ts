import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { verifyByPdfUpload } from "@/lib/blockchain";
import { insertVerificationLog } from "@/lib/db";
import { extractClaimedCertIdFromPdf, sha256HexPrefixed } from "@/lib/pdf";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Please sign in with your verifier profile to upload and verify PDFs." },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "Please attach a certificate PDF file." },
        { status: 400 }
      );
    }

    if (file.size === 0) {
      return NextResponse.json(
        { error: "Uploaded file is empty." },
        { status: 400 }
      );
    }

    if (file.size > 15 * 1024 * 1024) {
      return NextResponse.json(
        { error: "PDF file exceeds 15 MB demo limit." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    const uploadedPdfHash = sha256HexPrefixed(bytes);
    const claimedCertId = await extractClaimedCertIdFromPdf(bytes, file.name);

    const result = await verifyByPdfUpload({
      uploadedPdfHash,
      claimedCertId,
      filename: file.name,
    });

    insertVerificationLog({
      id: `log-${crypto.randomUUID().slice(0, 10)}`,
      verifierUserId: user.id,
      verifierName: user.name,
      verifierOrg: user.organization,
      verifierType: user.verifierType,
      method: "PDF_UPLOAD",
      queryInput: file.name,
      matchedCertId: result.certificate?.certId ?? claimedCertId,
      uploadedPdfHash,
      status: result.status,
      summary: result.message,
    });

    return NextResponse.json({ result });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "PDF verification failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
