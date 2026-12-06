import { NextResponse } from "next/server";
import { getBlockchainOverview } from "@/lib/blockchain";
import { listAllCertificates } from "@/lib/db";
import { DEMO_ACCOUNTS } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const chain = await getBlockchainOverview();
    const certificates = listAllCertificates().map((c) => ({
      certId: c.certId,
      studentName: c.studentName,
      universityName: c.universityName,
      universityCode: c.universityCode,
      degreeTitle: c.degreeTitle,
      issueDate: c.issueDate,
      revoked: c.revoked,
    }));
    return NextResponse.json({
      ok: true,
      chain,
      certificates,
      demoAccounts: DEMO_ACCOUNTS.map((a) => ({
        email: a.email,
        password: a.password,
        role: a.role,
        label: a.label,
        organization: a.organization,
        verifierType: a.verifierType,
        description: a.description,
      })),
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Blockchain health check failed";
    return NextResponse.json(
      { ok: false, error: message },
      { status: 503 }
    );
  }
}
