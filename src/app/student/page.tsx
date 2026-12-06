"use client";

import React, { useEffect, useState } from "react";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  GraduationCap,
  QrCode,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { DemoLoginPanel } from "@/components/DemoLoginPanel";
import type { CertificateRecord, PublicUser } from "@/lib/types";

export default function StudentPage() {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [selectedCert, setSelectedCert] = useState<CertificateRecord | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  async function loadProfileAndCerts() {
    setLoading(true);
    setError(null);
    try {
      const meRes = await fetch("/api/auth/me", { cache: "no-store" });
      const meData = (await meRes.json()) as { user: PublicUser | null };
      setUser(meData.user);
      setAuthChecked(true);

      if (meData.user && (meData.user.role === "STUDENT" || meData.user.role === "ADMIN")) {
        const res = await fetch("/api/certificates", { cache: "no-store" });
        const data = (await res.json()) as {
          certificates?: CertificateRecord[];
          error?: string;
        };
        if (!res.ok) {
          setError(data.error || "Could not load certificates.");
        } else {
          const list = data.certificates || [];
          setCertificates(list);
          setSelectedCert((prev) =>
            prev
              ? list.find((c) => c.certId === prev.certId) ||
                list.find((c) => !c.revoked) ||
                list[0] ||
                null
              : list.find((c) => !c.revoked) || list[0] || null
          );
        }
      }
    } catch {
      setError("Failed to connect to VeriLedger server.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const meRes = await fetch("/api/auth/me", { cache: "no-store" });
        const meData = (await meRes.json()) as { user: PublicUser | null };
        if (!active) return;
        setUser(meData.user);
        setAuthChecked(true);

        if (meData.user && (meData.user.role === "STUDENT" || meData.user.role === "ADMIN")) {
          setLoading(true);
          const res = await fetch("/api/certificates", { cache: "no-store" });
          const data = (await res.json()) as {
            certificates?: CertificateRecord[];
            error?: string;
          };
          if (!active) return;
          if (!res.ok) {
            setError(data.error || "Could not load certificates.");
          } else {
            const list = data.certificates || [];
            setCertificates(list);
            setSelectedCert(list.find((c) => !c.revoked) || list[0] || null);
          }
        }
      } catch {
        if (active) setError("Failed to connect to VeriLedger server.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void init();
    return () => {
      active = false;
    };
  }, []);

  function copyValue(key: string, value: string) {
    navigator.clipboard.writeText(value).then(() => {
      setCopiedField(key);
      setTimeout(() => setCopiedField(null), 1800);
    });
  }

  if (!authChecked) {
    return (
      <div className="bg-[#FFFFFF] border border-[#DCD9D0] rounded-lg p-8 text-sm text-[#4A524F]">
        Loading student profile...
      </div>
    );
  }

  if (!user || (user.role !== "STUDENT" && user.role !== "ADMIN")) {
    return (
      <div className="space-y-4">
        {user ? (
          <div className="bg-[#FDF5E7] border border-[#EBD1A0] rounded-md px-4 py-3 text-sm text-[#9A5B0B]">
            Currently signed in as <strong>{user.name}</strong> ({user.role}). Sign in with a Student profile below to view student certificates.
          </div>
        ) : null}
        <DemoLoginPanel
          title="Student Profile Sign In"
          subtitle="Sign in with your student email to view university-issued certificates and download official PDFs with embedded QR verification."
          filterRoles={["STUDENT"]}
          redirectTo="/student"
          onSuccess={loadProfileAndCerts}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Student Profile Header */}
      <section className="bg-[#FFFFFF] border border-[#DCD9D0] rounded-lg p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-md bg-[#142925] text-[#F7F6F2] flex items-center justify-center shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-[#171C1A]">{user.name}</h1>
            <div className="text-sm text-[#4A524F] mt-0.5">
              {user.email} · {user.organization || "Student Credential Holder"}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <div className="px-3.5 py-2 rounded-md bg-[#FAF9F5] border border-[#DCD9D0]">
            <div className="text-xs text-[#666E6A]">Issued Credentials</div>
            <div className="text-base font-semibold tabular-nums text-[#171C1A]">
              {certificates.length}
            </div>
          </div>
          <div className="px-3.5 py-2 rounded-md bg-[#EAF6F0] border border-[#B8DFCA]">
            <div className="text-xs text-[#0F6B43]">Active On-Chain</div>
            <div className="text-base font-semibold tabular-nums text-[#0F6B43]">
              {certificates.filter((c) => !c.revoked).length}
            </div>
          </div>
        </div>
      </section>

      {error ? (
        <div className="bg-[#FEF1F0] border border-[#F3C1BC] text-[#B42318] rounded-md px-4 py-3 text-sm">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="bg-[#FFFFFF] border border-[#DCD9D0] rounded-lg p-8 text-sm text-[#4A524F]">
          Syncing credentials with Ethereum smart contract...
        </div>
      ) : certificates.length === 0 ? (
        <div className="bg-[#FFFFFF] border border-[#DCD9D0] rounded-lg p-8 text-center space-y-2">
          <FileText className="w-8 h-8 text-[#666E6A] mx-auto" />
          <h2 className="text-base font-semibold text-[#171C1A]">
            No certificates published for {user.email} yet
          </h2>
          <p className="text-sm text-[#4A524F] max-w-md mx-auto">
            When an authorized university publishes a certificate to your email address, it will appear here immediately for download.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Certificate List */}
          <div className="lg:col-span-5 bg-[#FFFFFF] border border-[#DCD9D0] rounded-lg overflow-hidden">
            <div className="px-4 py-3 bg-[#FAF9F5] border-b border-[#DCD9D0] text-xs font-semibold text-[#142925]">
              Your Academic Credentials
            </div>
            <div className="divide-y divide-[#EAE7DF]">
              {certificates.map((cert) => {
                const isSelected = selectedCert?.certId === cert.certId;
                return (
                  <button
                    key={cert.certId}
                    type="button"
                    onClick={() => setSelectedCert(cert)}
                    className={`w-full text-left p-4 transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-[#EFF4FA]"
                        : "bg-[#FFFFFF] hover:bg-[#FAF9F5]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-mono-code text-xs font-medium text-[#142925]">
                        {cert.certId}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${
                          cert.revoked
                            ? "bg-[#FEF1F0] text-[#B42318] border-[#F3C1BC]"
                            : "bg-[#EAF6F0] text-[#0F6B43] border-[#B8DFCA]"
                        }`}
                      >
                        {cert.revoked ? "REVOKED" : "VALID"}
                      </span>
                    </div>
                    <div className="mt-1.5 text-sm font-semibold text-[#171C1A]">
                      {cert.degreeTitle}
                    </div>
                    <div className="text-xs text-[#4A524F] mt-0.5">
                      {cert.universityName} · Issued{" "}
                      <span className="tabular-nums">{cert.issueDate}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Official Specimen & Download Controls */}
          {selectedCert ? (
            <div className="lg:col-span-7 space-y-5">
              {/* Action Bar */}
              <div className="bg-[#FFFFFF] border border-[#DCD9D0] rounded-lg p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={`/api/certificates/${encodeURIComponent(selectedCert.certId)}/pdf`}
                    className="px-4 py-2 rounded-md bg-[#164A8A] hover:bg-[#10386B] text-sm font-medium text-[#FFFFFF] inline-flex items-center gap-2 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Official PDF</span>
                  </a>
                  <a
                    href={`/api/certificates/${encodeURIComponent(selectedCert.certId)}/qr`}
                    download={`${selectedCert.certId}-qr.png`}
                    className="px-3.5 py-2 rounded-md bg-[#FFFFFF] hover:bg-[#FAF9F5] border border-[#C4BFB2] text-sm font-medium text-[#171C1A] inline-flex items-center gap-2 transition-colors"
                  >
                    <QrCode className="w-4 h-4" />
                    <span>Download QR PNG</span>
                  </a>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => copyValue("id", selectedCert.certId)}
                    className="px-3 py-1.5 rounded-md bg-[#FAF9F5] hover:bg-[#EFEDE6] border border-[#DCD9D0] text-xs font-medium text-[#171C1A] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedField === "id" ? (
                      <Check className="w-3.5 h-3.5 text-[#0F6B43]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {copiedField === "id" ? "Copied ID" : "Copy ID"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      copyValue(
                        "link",
                        `${window.location.origin}/verify?id=${encodeURIComponent(selectedCert.certId)}`
                      )
                    }
                    className="px-3 py-1.5 rounded-md bg-[#FAF9F5] hover:bg-[#EFEDE6] border border-[#DCD9D0] text-xs font-medium text-[#171C1A] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedField === "link" ? (
                      <Check className="w-3.5 h-3.5 text-[#0F6B43]" />
                    ) : (
                      <ExternalLink className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {copiedField === "link" ? "Link Copied" : "Copy Verify URL"}
                    </span>
                  </button>
                </div>
              </div>

              {/* Official Diploma Specimen Preview */}
              <div className="bg-[#FFFFFF] border-2 border-[#142925] rounded-lg overflow-hidden">
                <div className="bg-[#142925] text-[#F7F6F2] px-6 py-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-10 border border-[#9A7B3B] bg-[#1B3631] flex items-center justify-center font-bold text-sm text-[#E9D7AC]">
                      {selectedCert.universityCode}
                    </div>
                    <div>
                      <div className="text-sm font-semibold tracking-wide uppercase">
                        {selectedCert.universityName}
                      </div>
                      <div className="text-[11px] text-[#C9D6D2]">
                        OFFICIAL ACADEMIC CREDENTIAL
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-[#D8C18B] font-semibold">
                      CERTIFICATE ID
                    </div>
                    <div className="font-mono-code text-xs text-[#FFFFFF]">
                      {selectedCert.certId}
                    </div>
                  </div>
                </div>

                <div className="p-6 sm:p-8 text-center space-y-4 border-b border-[#EAE7DF] bg-[#FFFFFF]">
                  {selectedCert.revoked ? (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#FEF1F0] border border-[#F3C1BC] text-xs font-semibold text-[#B42318]">
                      <ShieldAlert className="w-3.5 h-3.5" />
                      <span>REVOKED: {selectedCert.revokeReason}</span>
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#EAF6F0] border border-[#B8DFCA] text-xs font-semibold text-[#0F6B43]">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>BLOCKCHAIN VERIFIED CREDENTIAL</span>
                    </div>
                  )}

                  <div className="font-serif-cert italic text-sm text-[#666E6A]">
                    This document certifies that
                  </div>
                  <div className="font-serif-cert text-3xl font-semibold text-[#142925]">
                    {selectedCert.studentName}
                  </div>
                  <div className="text-xs text-[#666E6A]">
                    Student Registry ID:{" "}
                    <span className="font-mono-code">
                      {selectedCert.studentRollId}
                    </span>
                  </div>

                  <div className="border-t border-[#EAE7DF] max-w-md mx-auto pt-3 font-serif-cert italic text-sm text-[#666E6A]">
                    has satisfied all requirements for the conferral of
                  </div>
                  <div className="font-serif-cert text-xl font-semibold text-[#171C1A]">
                    {selectedCert.degreeTitle}
                  </div>
                  <div className="text-sm text-[#4A524F]">
                    {selectedCert.department} · {selectedCert.gradeOrHonors}
                  </div>
                </div>

                <div className="px-6 py-4 bg-[#FAF9F5] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="space-y-1.5 text-xs min-w-0">
                    <div className="text-[#666E6A]">
                      Issued:{" "}
                      <strong className="text-[#171C1A] tabular-nums">
                        {selectedCert.issueDate}
                      </strong>
                    </div>
                    <div className="text-[#666E6A]">
                      Issuer Wallet:{" "}
                      <span className="font-mono-code text-[#142925] break-all">
                        {selectedCert.issuerWallet}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#666E6A] block">PDF SHA-256 Digest</span>
                      <span className="text-[11px] font-mono-code text-[#171C1A] break-all">
                        {selectedCert.pdfHash}
                      </span>
                    </div>
                  </div>
                  <div className="shrink-0 bg-[#FFFFFF] p-1.5 border border-[#DCD9D0] rounded">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/api/certificates/${encodeURIComponent(selectedCert.certId)}/qr`}
                      alt={`Verification QR code for ${selectedCert.certId}`}
                      className="w-20 h-20"
                    />
                  </div>
                </div>
              </div>

              {/* Cryptographic Proof Details */}
              <div className="bg-[#FFFFFF] border border-[#DCD9D0] rounded-lg p-4 space-y-2.5 text-xs">
                <div className="font-semibold text-[#171C1A]">
                  On-Chain Anchor Receipt (Attach downloaded PDF to job or higher-ed applications)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <span className="text-[#666E6A] block">Transaction Hash</span>
                    <span className="font-mono-code break-all text-[#171C1A]">
                      {selectedCert.txHash}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#666E6A] block">Block &amp; Contract</span>
                    <span className="text-[#171C1A] break-all">
                      Block{" "}
                      <span className="font-mono-code">
                        #{selectedCert.blockNumber}
                      </span>{" "}
                      ·{" "}
                      <span className="font-mono-code">
                        {selectedCert.contractAddress}
                      </span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
