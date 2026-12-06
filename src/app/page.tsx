"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  FileCheck2,
  FileUp,
  GraduationCap,
  QrCode,
  Search,
  ShieldCheck,
} from "lucide-react";
import type { PublicUser } from "@/lib/types";

interface HealthCertSummary {
  certId: string;
  studentName: string;
  universityName: string;
  universityCode: string;
  degreeTitle: string;
  issueDate: string;
  revoked: boolean;
}

interface HealthPayload {
  ok: boolean;
  error?: string;
  chain?: {
    rpcUrl: string;
    chainId: number;
    networkName: string;
    contractAddress: string;
    blockNumber: number;
    totalCertificatesOnChain: number;
    registeredUniversityWallets: number;
  };
  certificates?: HealthCertSummary[];
  demoAccounts?: Array<{
    email: string;
    password: string;
    role: string;
    label: string;
    organization: string;
    description: string;
  }>;
}

export default function HomePage() {
  const router = useRouter();
  const [health, setHealth] = useState<HealthPayload | null>(null);
  const [user, setUser] = useState<PublicUser | null>(null);
  const [switchingEmail, setSwitchingEmail] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/health", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: HealthPayload) => setHealth(d))
      .catch(() =>
        setHealth({
          ok: false,
          error: "Local Hardhat RPC not reachable yet.",
        })
      );

    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { user: PublicUser | null }) => setUser(d.user))
      .catch(() => {});
  }, []);

  async function quickSwitch(
    email: string,
    password: string,
    targetRoute: string
  ) {
    setSwitchingEmail(email);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (res.ok) {
        router.push(targetRoute);
        router.refresh();
      }
    } finally {
      setSwitchingEmail(null);
    }
  }

  const roleRoutes: Record<string, string> = {
    UNIVERSITY: "/university",
    STUDENT: "/student",
    VERIFIER: "/verifier",
    ADMIN: "/admin",
  };

  const liveCerts = health?.certificates || [];

  return (
    <div className="space-y-8">
      {/* Primary Operational Launchpad */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-[#FFFFFF] border border-[#DCD9D0] rounded-lg p-6 sm:p-8 space-y-6">
            <div className="space-y-3">
              <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#171C1A] leading-tight">
                Academic credentials anchored on Ethereum, verified in seconds
              </h1>
              <p className="text-base text-[#4A524F] leading-relaxed max-w-[65ch]">
                Universities publish tamper-evident certificates onto the{" "}
                <code className="font-mono-code text-sm bg-[#EFEDE6] px-1.5 py-0.5 rounded text-[#142925]">
                  CertificateRegistry
                </code>{" "}
                smart contract. Students download official PDFs with embedded QR
                codes, and employers or graduate admissions verify authenticity
                immediately without waiting on registrar correspondence.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/verifier"
                className="px-4 py-2.5 rounded-md bg-[#164A8A] hover:bg-[#10386B] text-sm font-medium text-[#FFFFFF] inline-flex items-center gap-2 transition-colors"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Open Verifier Desk</span>
              </Link>
              <Link
                href="/student"
                className="px-4 py-2.5 rounded-md bg-[#142925] hover:bg-[#1D3B35] text-sm font-medium text-[#FFFFFF] inline-flex items-center gap-2 transition-colors"
              >
                <GraduationCap className="w-4 h-4" />
                <span>Student Profile</span>
              </Link>
              <Link
                href="/university"
                className="px-4 py-2.5 rounded-md bg-[#FFFFFF] hover:bg-[#FAF9F5] border border-[#C4BFB2] text-sm font-medium text-[#171C1A] inline-flex items-center gap-2 transition-colors"
              >
                <Building2 className="w-4 h-4" />
                <span>University Issuer</span>
              </Link>
            </div>

            {/* Operational Workflow Ledger */}
            <div className="pt-5 border-t border-[#EAE7DF] space-y-3">
              <h2 className="text-sm font-semibold text-[#142925]">
                How trust moves across the registry
              </h2>
              <div className="divide-y divide-[#EAE7DF] border border-[#DCD9D0] rounded-md bg-[#FAF9F5]">
                <div className="p-3.5 flex items-start gap-3">
                  <Building2 className="w-4 h-4 text-[#142925] mt-0.5 shrink-0" />
                  <div className="text-sm">
                    <span className="font-semibold text-[#171C1A]">
                      University Registrar Issues &amp; Anchors:
                    </span>{" "}
                    <span className="text-[#4A524F]">
                      Authorized institutions generate the official PDF, compute
                      its SHA-256 digest, and sign an immutable on-chain record
                      using their university wallet.
                    </span>
                  </div>
                </div>
                <div className="p-3.5 flex items-start gap-3">
                  <GraduationCap className="w-4 h-4 text-[#142925] mt-0.5 shrink-0" />
                  <div className="text-sm">
                    <span className="font-semibold text-[#171C1A]">
                      Student Downloads Portable PDF:
                    </span>{" "}
                    <span className="text-[#4A524F]">
                      Students sign in to their profile, inspect their anchored
                      credentials, and download the exact PDF stamped with
                      Certificate ID and QR code for job or higher-ed
                      applications.
                    </span>
                  </div>
                </div>
                <div className="p-3.5 flex items-start gap-3">
                  <QrCode className="w-4 h-4 text-[#142925] mt-0.5 shrink-0" />
                  <div className="text-sm">
                    <span className="font-semibold text-[#171C1A]">
                      Employer or University Verifies in Three Ways:
                    </span>{" "}
                    <span className="text-[#4A524F]">
                      Verifiers sign in and confirm authenticity immediately by
                      Certificate ID, QR scan/upload, or dropping the attached
                      PDF directly to verify its SHA-256 hash.
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Three Verification Channels Summary */}
          <div className="bg-[#FFFFFF] border border-[#DCD9D0] rounded-lg p-5 sm:p-6 space-y-3">
            <h2 className="text-sm font-semibold text-[#171C1A]">
              Three equivalent verification channels
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 rounded-md bg-[#FAF9F5] border border-[#DCD9D0] space-y-1.5">
                <div className="flex items-center gap-1.5 font-semibold text-[#142925]">
                  <Search className="w-3.5 h-3.5 text-[#164A8A]" />
                  <span>Certificate ID</span>
                </div>
                <p className="text-[#4A524F] leading-relaxed">
                  Query{" "}
                  <span className="font-mono-code text-[#171C1A]">
                    verifyById()
                  </span>{" "}
                  directly on-chain to inspect student, degree, issuer, and
                  revocation status.
                </p>
              </div>
              <div className="p-3.5 rounded-md bg-[#FAF9F5] border border-[#DCD9D0] space-y-1.5">
                <div className="flex items-center gap-1.5 font-semibold text-[#142925]">
                  <QrCode className="w-3.5 h-3.5 text-[#164A8A]" />
                  <span>QR Code Scan</span>
                </div>
                <p className="text-[#4A524F] leading-relaxed">
                  Scan via live camera, upload a QR screenshot, or open the
                  embedded verification URL directly.
                </p>
              </div>
              <div className="p-3.5 rounded-md bg-[#FAF9F5] border border-[#DCD9D0] space-y-1.5">
                <div className="flex items-center gap-1.5 font-semibold text-[#142925]">
                  <FileUp className="w-3.5 h-3.5 text-[#164A8A]" />
                  <span>PDF File Upload</span>
                </div>
                <p className="text-[#4A524F] leading-relaxed">
                  Hashes exact PDF bytes in SHA-256 and detects even single-byte
                  post-issuance tampering.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Live Smart Contract Telemetry + Tri-Check Stamp Specimen + Role Switcher */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-[#FFFFFF] border border-[#DCD9D0] rounded-lg overflow-hidden">
            <div className="px-5 py-3.5 bg-[#142925] text-[#F7F6F2] flex items-center justify-between">
              <span className="text-sm font-semibold">
                Smart Contract Registry Telemetry
              </span>
              <span
                className={`text-xs font-semibold tracking-wide px-2 py-0.5 rounded ${
                  health?.ok
                    ? "bg-[#1F4A3D] text-[#B7ECD0]"
                    : "bg-[#4A221E] text-[#F9C6C1]"
                }`}
              >
                {health?.ok ? "ACTIVE" : "OFFLINE"}
              </span>
            </div>

            {health?.ok && health.chain ? (
              <div className="p-5 space-y-4">
                <dl className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <dt className="text-xs text-[#666E6A]">Block Height</dt>
                    <dd className="text-lg font-semibold font-mono-code text-[#171C1A] mt-0.5">
                      #{health.chain.blockNumber}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#666E6A]">
                      Anchored Certificates
                    </dt>
                    <dd className="text-lg font-semibold tabular-nums text-[#171C1A] mt-0.5">
                      {health.chain.totalCertificatesOnChain}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#666E6A]">
                      Authorized Universities
                    </dt>
                    <dd className="text-lg font-semibold tabular-nums text-[#171C1A] mt-0.5">
                      {health.chain.registeredUniversityWallets}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#666E6A]">Network</dt>
                    <dd className="text-sm font-medium text-[#171C1A] mt-1">
                      Hardhat EVM (31337)
                    </dd>
                  </div>
                </dl>

                <div className="pt-3 border-t border-[#EAE7DF]">
                  <div className="text-xs text-[#666E6A]">
                    Deployed CertificateRegistry Address
                  </div>
                  <div className="mt-1 text-[11px] sm:text-xs font-mono-code break-all text-[#142925] bg-[#F7F6F2] border border-[#DCD9D0] rounded px-2.5 py-2">
                    {health.chain.contractAddress}
                  </div>
                </div>

                {/* Tri-Check Integrity Stamp Specimen */}
                <div className="pt-3 border-t border-[#EAE7DF] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#171C1A]">
                      Tri-Check Integrity Stamp Specimen
                    </span>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#EAF6F0] text-[#0F6B43] border border-[#B8DFCA] whitespace-nowrap shrink-0">
                      VALID SPECIMEN
                    </span>
                  </div>
                  <div className="border border-[#DCD9D0] rounded-md overflow-hidden bg-[#FAF9F5]">
                    <div className="px-3 py-1.5 bg-[#EAF6F0] border-b border-[#B8DFCA] flex items-center justify-between text-[11px] text-[#0F6B43]">
                      <span className="font-mono-code font-medium">
                        CERT-2026-AIT-0001
                      </span>
                      <span className="font-semibold">Aurelia Tech (AIT)</span>
                    </div>
                    <div className="grid grid-cols-3 divide-x divide-[#DCD9D0] text-[11px]">
                      <div className="p-2.5">
                        <div className="text-[#666E6A]">1. SHA-256</div>
                        <div className="mt-1 flex items-center gap-1 font-semibold text-[#0F6B43]">
                          <CheckCircle2 className="w-3 h-3 shrink-0" />
                          <span>Matched</span>
                        </div>
                      </div>
                      <div className="p-2.5">
                        <div className="text-[#666E6A]">2. Signer</div>
                        <div className="mt-1 flex items-center gap-1 font-semibold text-[#0F6B43]">
                          <CheckCircle2 className="w-3 h-3 shrink-0" />
                          <span>Authorized</span>
                        </div>
                      </div>
                      <div className="p-2.5">
                        <div className="text-[#666E6A]">3. Status</div>
                        <div className="mt-1 flex items-center gap-1 font-semibold text-[#0F6B43]">
                          <CheckCircle2 className="w-3 h-3 shrink-0" />
                          <span>Active</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-5 text-sm text-[#B42318] bg-[#FEF1F0]">
                {health?.error ||
                  "Connecting to Hardhat local node... Start with 'npm run demo'."}
              </div>
            )}
          </div>

          {/* Instant Demo Role Switcher (all 7 roles including Governance Admin) */}
          <div className="bg-[#FFFFFF] border border-[#DCD9D0] rounded-lg p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#171C1A]">
                Launch Demo Role Workspace
              </h2>
              {user ? (
                <span className="text-xs font-medium text-[#0F6B43] bg-[#EAF6F0] px-2 py-0.5 rounded">
                  Signed in: {user.role}
                </span>
              ) : null}
            </div>
            <p className="text-xs text-[#666E6A]">
              No wallet or API configuration needed. Select any synthetic demo
              role below to sign in and test immediately.
            </p>
            <div className="space-y-2">
              {health?.demoAccounts?.map((acc) => {
                const target = roleRoutes[acc.role] || "/";
                const isBusy = switchingEmail === acc.email;
                return (
                  <button
                    key={acc.email}
                    type="button"
                    disabled={isBusy}
                    onClick={() => quickSwitch(acc.email, acc.password, target)}
                    className="w-full text-left px-3 py-2.5 rounded-md border border-[#DCD9D0] hover:border-[#164A8A] hover:bg-[#FAF9F5] transition-colors flex items-center justify-between gap-3 cursor-pointer disabled:opacity-60"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#171C1A]">
                        {acc.label}
                      </div>
                      <div className="text-[11px] text-[#666E6A] truncate">
                        {acc.organization}
                      </div>
                    </div>
                    <span className="text-xs font-medium text-[#164A8A] inline-flex items-center gap-1 shrink-0">
                      <span>{isBusy ? "Opening..." : "Enter"}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Live On-Chain Registry Fixtures */}
      <section className="bg-[#FFFFFF] border border-[#DCD9D0] rounded-lg p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#EAE7DF]">
          <div className="flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-[#142925]" />
            <h2 className="text-sm font-semibold text-[#171C1A]">
              Anchored Sample Certificates ({liveCerts.length})
            </h2>
          </div>
          <Link
            href="/verifier"
            className="text-xs font-semibold text-[#164A8A] hover:underline"
          >
            Test in Verifier Desk →
          </Link>
        </div>

        {/* Desktop Table */}
        <div className="mt-4 hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-xs text-[#666E6A] border-b border-[#EAE7DF]">
                <th className="pb-2 pr-4 font-medium whitespace-nowrap">
                  Certificate ID
                </th>
                <th className="pb-2 pr-4 font-medium whitespace-nowrap">
                  Student
                </th>
                <th className="pb-2 pr-4 font-medium whitespace-nowrap">
                  Issuing University
                </th>
                <th className="pb-2 pr-4 font-medium">Credential</th>
                <th className="pb-2 font-medium whitespace-nowrap">
                  On-Chain Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE7DF]">
              {liveCerts.map((cert) => (
                <tr key={cert.certId}>
                  <td className="py-2.5 pr-4 font-mono-code text-xs text-[#142925] whitespace-nowrap">
                    {cert.certId}
                  </td>
                  <td className="py-2.5 pr-4 font-medium text-[#171C1A] whitespace-nowrap">
                    {cert.studentName}
                  </td>
                  <td className="py-2.5 pr-4 text-[#4A524F] whitespace-nowrap">
                    {cert.universityName}
                  </td>
                  <td className="py-2.5 pr-4 text-[#4A524F]">
                    {cert.degreeTitle}
                  </td>
                  <td className="py-2.5 whitespace-nowrap">
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded border ${
                        cert.revoked
                          ? "text-[#B42318] bg-[#FEF1F0] border-[#F3C1BC]"
                          : "text-[#0F6B43] bg-[#EAF6F0] border-[#B8DFCA]"
                      }`}
                    >
                      {cert.revoked ? "REVOKED" : "VALID"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked List (no clipped columns) */}
        <div className="mt-3 md:hidden divide-y divide-[#EAE7DF]">
          {liveCerts.map((cert) => (
            <div key={cert.certId} className="py-3 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-code text-xs font-medium text-[#142925]">
                  {cert.certId}
                </span>
                <span
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${
                    cert.revoked
                      ? "text-[#B42318] bg-[#FEF1F0] border-[#F3C1BC]"
                      : "text-[#0F6B43] bg-[#EAF6F0] border-[#B8DFCA]"
                  }`}
                >
                  {cert.revoked ? "REVOKED" : "VALID"}
                </span>
              </div>
              <div className="text-sm font-semibold text-[#171C1A]">
                {cert.studentName} — {cert.degreeTitle}
              </div>
              <div className="text-xs text-[#4A524F]">{cert.universityName}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
