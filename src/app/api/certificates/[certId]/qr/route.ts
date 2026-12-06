import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getCertificateRowById } from "@/lib/db";
import { generateQrPngBuffer } from "@/lib/pdf";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ certId: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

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
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const origin = new URL(request.url).origin;
    const pngBuffer = await generateQrPngBuffer(cert.cert_id, origin);
    return new NextResponse(new Uint8Array(pngBuffer), {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": `inline; filename="${cert.cert_id}-qr.png"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "QR generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
