import fs from "node:fs";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { ensureChainReady } from "@/lib/blockchain";
import { getCertificateRowById } from "@/lib/db";
import { createTamperedDemoPdf, generateQrPngBuffer } from "@/lib/pdf";

export const dynamic = "force-dynamic";

const ALLOWED_DEMO_CERT_ID = "CERT-2026-AIT-0001";

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Sign in to download demo verification fixtures." },
        { status: 401 }
      );
    }

    await ensureChainReady();
    const url = new URL(request.url);
    const kind = url.searchParams.get("kind") || "valid";

    const row = getCertificateRowById(ALLOWED_DEMO_CERT_ID);
    if (!row || !fs.existsSync(row.pdf_path)) {
      return NextResponse.json(
        { error: "Demo sample certificate not found." },
        { status: 404 }
      );
    }

    if (kind === "qr") {
      const pngBuffer = await generateQrPngBuffer(ALLOWED_DEMO_CERT_ID, url.origin);
      return new NextResponse(new Uint8Array(pngBuffer), {
        status: 200,
        headers: {
          "Content-Type": "image/png",
          "Content-Disposition": `attachment; filename="${ALLOWED_DEMO_CERT_ID}-qr.png"`,
          "Cache-Control": "no-store",
        },
      });
    }

    const originalBytes = fs.readFileSync(row.pdf_path);

    if (kind === "tampered") {
      const tamperedBytes = await createTamperedDemoPdf(
        originalBytes,
        ALLOWED_DEMO_CERT_ID
      );
      return new NextResponse(Buffer.from(tamperedBytes), {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${ALLOWED_DEMO_CERT_ID}-TAMPERED-TEST.pdf"`,
          "Cache-Control": "no-store",
        },
      });
    }

    return new NextResponse(originalBytes, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${ALLOWED_DEMO_CERT_ID}-VALID.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to prepare demo sample";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
