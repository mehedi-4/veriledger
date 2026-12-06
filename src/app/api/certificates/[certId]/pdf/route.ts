import fs from "node:fs";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { ensureChainReady } from "@/lib/blockchain";
import { getCertificateRowById } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ certId: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Sign in to download official certificate PDFs." },
        { status: 401 }
      );
    }

    await ensureChainReady();
    const { certId } = await context.params;
    const cert = getCertificateRowById(certId);

    if (!cert) {
      return NextResponse.json({ error: "Certificate not found" }, { status: 404 });
    }

    const isOwnerStudent =
      user.role === "STUDENT" &&
      cert.student_email.toLowerCase() === user.email.toLowerCase();
    const isIssuer =
      user.role === "UNIVERSITY" && cert.issuer_user_id === user.id;
    const isAdmin = user.role === "ADMIN";

    if (!isOwnerStudent && !isIssuer && !isAdmin) {
      return NextResponse.json(
        { error: "Only the certificate holder or issuing university can download this file." },
        { status: 403 }
      );
    }

    if (!fs.existsSync(cert.pdf_path)) {
      return NextResponse.json(
        { error: "Certificate PDF file not found on disk." },
        { status: 404 }
      );
    }

    const bytes = fs.readFileSync(cert.pdf_path);
    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${cert.cert_id}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Download failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
