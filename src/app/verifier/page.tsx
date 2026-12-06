"use client";

import React, { useEffect, useState } from "react";
import {
  Download,
  FileCheck2,
  FileUp,
  History,
  QrCode,
  Search,
  ShieldCheck,
} from "lucide-react";
import { DemoLoginPanel } from "@/components/DemoLoginPanel";
import { QrScannerPanel } from "@/components/QrScannerPanel";
import { VerificationResultCard } from "@/components/VerificationResultCard";
import type {
  PublicUser,
  VerificationLogEntry,
  VerificationResult,
} from "@/lib/types";

type TabMode = "ID" | "QR" | "PDF";

export default function VerifierPage() {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [activeTab, setActiveTab] = useState<TabMode>("ID");
  const [certIdInput, setCertIdInput] = useState("CERT-2026-AIT-0001");
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [logs, setLogs] = useState<VerificationLogEntry[]>([]);
  const [dragActive, setDragActive] = useState(false);

  async function loadUserAndLogs() {
    const meRes = await fetch("/api/auth/me", { cache: "no-store" });
    const meData = (await meRes.json()) as { user: PublicUser | null };
    setUser(meData.user);
    setAuthChecked(true);

    if (meData.user) {
      const logRes = await fetch("/api/verify/logs", { cache: "no-store" });
      if (logRes.ok) {
        const lData = (await logRes.json()) as { logs: VerificationLogEntry[] };
        setLogs(lData.logs || []);
      }
    }
  }

  useEffect(() => {
    let active = true;
    async function init() {
      const meRes = await fetch("/api/auth/me", { cache: "no-store" });
      const meData = (await meRes.json()) as { user: PublicUser | null };
      if (!active) return;
      setUser(meData.user);
      setAuthChecked(true);

      if (meData.user) {
        const logRes = await fetch("/api/verify/logs", { cache: "no-store" });
        if (active && logRes.ok) {
          const lData = (await logRes.json()) as { logs: VerificationLogEntry[] };
          setLogs(lData.logs || []);
        }
      }
    }
    void init();
    return () => {
      active = false;
    };
  }, []);

  async function verifyByIdOrQr(input: string, method: "ID" | "QR") {
    if (!input.trim()) return;
    setError(null);
    setVerifying(true);
    try {
      const res = await fetch("/api/verify/id", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input, method }),
      });
      const data = (await res.json()) as {
        result?: VerificationResult;
        error?: string;
      };
      if (!res.ok || !data.result) {
        setError(data.error || "Verification request failed.");
        return;
      }
      setResult(data.result);
      await loadUserAndLogs();
    } catch {
      setError("Network error while verifying against smart contract.");
    } finally {
      setVerifying(false);
    }
  }

  async function verifyPdfFile(file: File) {
    setError(null);
    setVerifying(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/verify/pdf", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as {
        result?: VerificationResult;
        error?: string;
      };
      if (!res.ok || !data.result) {
        setError(data.error || "PDF verification failed.");
        return;
      }
      setResult(data.result);
      await loadUserAndLogs();
    } catch {
      setError("Network error while uploading certificate PDF.");
    } finally {
      setVerifying(false);
    }
  }

  if (!authChecked) {
    return (
      <div className="bg-[#FFFFFF] border border-[#DCD9D0] rounded-lg p-8 text-sm text-[#4A524F]">
        Loading verifier workspace...
      </div>
    );
  }

  if (!user) {
    return (
      <DemoLoginPanel
        title="Employer & Higher-Education Verifier Sign In"
        subtitle="Sign in with your employer or university admissions profile to verify applicant certificates by Certificate ID, QR code, or PDF upload."
        filterRoles={["VERIFIER", "ADMIN"]}
        redirectTo="/verifier"
        onSuccess={loadUserAndLogs}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Verifier Profile Header */}
      <section className="bg-[#FFFFFF] border border-[#DCD9D0] rounded-lg p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-md bg-[#164A8A] text-[#FFFFFF] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-semibold text-[#171C1A]">
                {user.organization}
              </h1>
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#EFEDE6] text-[#142925] border border-[#DCD9D0]">
                {user.verifierType === "HIGHER_EDUCATION"
                  ? "HIGHER EDUCATION ADMISSIONS"
                  : user.role === "VERIFIER"
                    ? "EMPLOYER VERIFIER"
                    : user.role}
              </span>
            </div>
            <div className="text-sm text-[#4A524F] mt-0.5">
              Reviewer: {user.name} ({user.email})
            </div>
          </div>
        </div>

        <div className="px-3.5 py-2 rounded-md bg-[#FAF9F5] border border-[#DCD9D0] text-xs">
          <div className="text-[#666E6A]">Logged Verifications</div>
          <div className="text-base font-semibold tabular-nums text-[#171C1A]">
            {logs.length}
          </div>
        </div>
      </section>

      {/* Three-Way Verification Bench */}
      <section className="bg-[#FFFFFF] border border-[#DCD9D0] rounded-lg overflow-hidden">
        <div className="border-b border-[#DCD9D0] bg-[#FAF9F5] px-4 sm:px-6 pt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1" role="tablist" aria-label="Verification Method">
            {(
              [
                { id: "ID", label: "Verify by Certificate ID", icon: Search },
                { id: "QR", label: "Verify by QR Code", icon: QrCode },
                { id: "PDF", label: "Upload Certificate PDF", icon: FileUp },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setError(null);
                  }}
                  className={`px-4 py-2.5 text-sm font-medium border-b-2 inline-flex items-center gap-2 cursor-pointer transition-colors ${
                    isActive
                      ? "bg-[#FFFFFF] border-[#164A8A] text-[#164A8A]"
                      : "border-transparent text-[#4A524F] hover:text-[#171C1A]"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {activeTab === "ID" ? (
            <div className="space-y-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  verifyByIdOrQr(certIdInput, "ID");
                }}
                className="flex flex-col sm:flex-row gap-2.5"
              >
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#666E6A] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={certIdInput}
                    onChange={(e) => setCertIdInput(e.target.value)}
                    placeholder="Enter Certificate ID (e.g. CERT-2026-AIT-0001)"
                    className="w-full pl-9 pr-3 py-2.5 text-sm font-mono-code bg-[#FFFFFF] border border-[#DCD9D0] rounded-md text-[#171C1A]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={verifying || !certIdInput.trim()}
                  className="px-5 py-2.5 rounded-md bg-[#164A8A] hover:bg-[#10386B] text-sm font-medium text-[#FFFFFF] cursor-pointer disabled:opacity-50 shrink-0"
                >
                  {verifying ? "Querying Blockchain..." : "Verify on Blockchain"}
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-[#666E6A]">Sample IDs:</span>
                {[
                  { id: "CERT-2026-AIT-0001", tag: "Valid · AIT" },
                  { id: "CERT-2026-CNU-0002", tag: "Valid · CNU" },
                  { id: "CERT-2025-AIT-0003", tag: "Revoked · AIT" },
                  { id: "CERT-2026-FAKE-9999", tag: "Not Found" },
                ].map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => {
                      setCertIdInput(sample.id);
                      verifyByIdOrQr(sample.id, "ID");
                    }}
                    className="px-2.5 py-1 rounded bg-[#FAF9F5] hover:bg-[#EFEDE6] border border-[#DCD9D0] text-[#142925] cursor-pointer"
                  >
                    <span className="font-mono-code">{sample.id}</span>{" "}
                    <span className="text-[#4A524F]">({sample.tag})</span>
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {activeTab === "QR" ? (
            <div className="space-y-4">
              <QrScannerPanel
                disabled={verifying}
                onDecoded={(payload) => verifyByIdOrQr(payload, "QR")}
              />
              <div className="pt-2 border-t border-[#EAE7DF] flex flex-wrap items-center justify-between gap-2 text-xs text-[#4A524F]">
                <span>
                  Need a QR image to test upload decoding? Download the sample QR PNG for{" "}
                  <code className="font-mono-code">CERT-2026-AIT-0001</code>:
                </span>
                <a
                  href="/api/demo/sample-pdf?kind=qr"
                  download="CERT-2026-AIT-0001-qr.png"
                  className="px-3 py-1.5 rounded bg-[#FAF9F5] hover:bg-[#EFEDE6] border border-[#DCD9D0] font-medium text-[#164A8A] inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Sample QR PNG</span>
                </a>
              </div>
            </div>
          ) : null}

          {activeTab === "PDF" ? (
            <div className="space-y-4">
              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                  const dropped = e.dataTransfer.files?.[0];
                  if (dropped) verifyPdfFile(dropped);
                }}
                className={`border-2 border-dashed rounded-lg p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-colors focus-within:outline-2 focus-within:outline-[#164A8A] focus-within:outline-offset-2 ${
                  dragActive
                    ? "border-[#164A8A] bg-[#EFF4FA]"
                    : "border-[#C4BFB2] hover:border-[#164A8A] bg-[#FAF9F5]"
                }`}
              >
                <FileCheck2
                  className="w-8 h-8 text-[#164A8A] mb-2.5"
                  strokeWidth={1.75}
                />
                <span className="text-sm font-semibold text-[#171C1A]">
                  {verifying
                    ? "Computing SHA-256 and checking smart contract..."
                    : "Drop applicant PDF certificate here or click to browse"}
                </span>
                <span className="text-xs text-[#666E6A] mt-1 max-w-md">
                  VeriLedger hashes the exact PDF bytes in SHA-256 and compares them directly against the university&apos;s immutable on-chain anchor. Even a single edited character triggers Tampered detection.
                </span>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  disabled={verifying}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) verifyPdfFile(file);
                    e.target.value = "";
                  }}
                  className="sr-only"
                />
              </label>

              {/* Demo Verification Fixtures */}
              <div className="p-3.5 rounded-md bg-[#FAF9F5] border border-[#DCD9D0] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="text-[#4A524F]">
                  <strong className="text-[#171C1A]">Demo PDF Test Lab:</strong>{" "}
                  Download a genuine certificate PDF or a tampered copy (with modified text) and drop it above.
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <a
                    href="/api/demo/sample-pdf?kind=valid"
                    download="CERT-2026-AIT-0001-VALID.pdf"
                    className="px-3 py-1.5 rounded bg-[#EAF6F0] hover:bg-[#D7EFE3] border border-[#B8DFCA] font-medium text-[#0F6B43] inline-flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Genuine Sample PDF</span>
                  </a>
                  <a
                    href="/api/demo/sample-pdf?kind=tampered"
                    download="CERT-2026-AIT-0001-TAMPERED-TEST.pdf"
                    className="px-3 py-1.5 rounded bg-[#FEF1F0] hover:bg-[#FCE3E1] border border-[#F3C1BC] font-medium text-[#B42318] inline-flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Tampered Sample PDF</span>
                  </a>
                </div>
              </div>
            </div>
          ) : null}

          {error ? (
            <div className="text-sm font-medium text-[#B42318] bg-[#FEF1F0] border border-[#F3C1BC] rounded-md px-4 py-3">
              {error}
            </div>
          ) : null}
        </div>
      </section>

      {/* Live Verification Result */}
      {result ? <VerificationResultCard result={result} /> : null}

      {/* Verification Audit Log */}
      <section className="bg-[#FFFFFF] border border-[#DCD9D0] rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 bg-[#FAF9F5] border-b border-[#DCD9D0] flex items-center gap-2">
          <History className="w-4 h-4 text-[#142925]" />
          <h2 className="text-sm font-semibold text-[#171C1A]">
            Recent Verification Audit Trail
          </h2>
        </div>

        {logs.length === 0 ? (
          <div className="p-6 text-sm text-[#4A524F]">
            No checks logged for this profile yet. Verify an ID, QR code, or PDF above to record your first blockchain audit entry.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-[#666E6A] border-b border-[#EAE7DF] bg-[#FFFFFF]">
                  <th className="py-2.5 px-4 font-medium">Timestamp</th>
                  <th className="py-2.5 px-4 font-medium">Method</th>
                  <th className="py-2.5 px-4 font-medium">Query / File</th>
                  <th className="py-2.5 px-4 font-medium">Matched Cert ID</th>
                  <th className="py-2.5 px-4 font-medium">Verdict</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE7DF]">
                {logs.map((entry) => {
                  const statusStyle =
                    entry.status === "VALID"
                      ? "bg-[#EAF6F0] text-[#0F6B43] border-[#B8DFCA]"
                      : entry.status === "NOT_FOUND"
                        ? "bg-[#FDF5E7] text-[#9A5B0B] border-[#EBD1A0]"
                        : "bg-[#FEF1F0] text-[#B42318] border-[#F3C1BC]";
                  const methodLabel =
                    entry.method === "PDF_UPLOAD"
                      ? "PDF Upload"
                      : entry.method === "QR"
                        ? "QR Code"
                        : "Certificate ID";
                  const verdictLabel =
                    entry.status === "NOT_FOUND"
                      ? "Not Found"
                      : entry.status;
                  return (
                    <tr key={entry.id}>
                      <td className="py-2.5 px-4 tabular-nums text-[#4A524F] whitespace-nowrap">
                        {new Date(entry.createdAt).toLocaleString()}
                      </td>
                      <td className="py-2.5 px-4 font-medium text-[#171C1A] whitespace-nowrap">
                        {methodLabel}
                      </td>
                      <td
                        className={`py-2.5 px-4 text-[#171C1A] max-w-[240px] truncate ${
                          entry.method === "ID" ? "font-mono-code" : ""
                        }`}
                      >
                        {entry.queryInput}
                      </td>
                      <td className="py-2.5 px-4 font-mono-code text-[#142925] whitespace-nowrap">
                        {entry.matchedCertId || "—"}
                      </td>
                      <td className="py-2.5 px-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded border font-semibold ${statusStyle}`}
                        >
                          {verdictLabel}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
