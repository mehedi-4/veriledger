"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Download,
  FilePlus2,
  Search,
  ShieldAlert,
} from "lucide-react";
import { DemoLoginPanel } from "@/components/DemoLoginPanel";
import type { CertificateRecord, PublicUser } from "@/lib/types";

interface StudentOption {
  id: string;
  name: string;
  email: string;
  organization: string;
}

export default function UniversityPage() {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [students, setStudents] = useState<StudentOption[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "REVOKED">(
    "ALL"
  );

  // Issuance form state
  const [studentName, setStudentName] = useState("Nadia Rahman");
  const [studentEmail, setStudentEmail] = useState(
    "nadia.rahman@student.aurelia.edu"
  );
  const [studentRollId, setStudentRollId] = useState("AIT-CS-2026-104");
  const [degreeTitle, setDegreeTitle] = useState(
    "M.Sc. in Distributed Ledger Engineering"
  );
  const [department, setDepartment] = useState("School of Computing");
  const [gradeOrHonors, setGradeOrHonors] = useState("Distinction (3.91 / 4.00)");
  const [issueDate, setIssueDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [issuing, setIssuing] = useState(false);
  const [issueError, setIssueError] = useState<string | null>(null);
  const [newlyIssued, setNewlyIssued] = useState<CertificateRecord | null>(
    null
  );

  // Inline revocation state
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [revokeReason, setRevokeReason] = useState("");
  const [revokingBusy, setRevokingBusy] = useState(false);

  async function loadData() {
    const meRes = await fetch("/api/auth/me", { cache: "no-store" });
    const meData = (await meRes.json()) as { user: PublicUser | null };
    setUser(meData.user);
    setAuthChecked(true);

    if (meData.user && meData.user.role === "UNIVERSITY") {
      const [certRes, stuRes] = await Promise.all([
        fetch("/api/certificates", { cache: "no-store" }),
        fetch("/api/students", { cache: "no-store" }),
      ]);
      if (certRes.ok) {
        const cData = (await certRes.json()) as {
          certificates: CertificateRecord[];
        };
        setCertificates(cData.certificates || []);
      }
      if (stuRes.ok) {
        const sData = (await stuRes.json()) as { students: StudentOption[] };
        setStudents(sData.students || []);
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

      if (meData.user && meData.user.role === "UNIVERSITY") {
        const [certRes, stuRes] = await Promise.all([
          fetch("/api/certificates", { cache: "no-store" }),
          fetch("/api/students", { cache: "no-store" }),
        ]);
        if (!active) return;
        if (certRes.ok) {
          const cData = (await certRes.json()) as {
            certificates: CertificateRecord[];
          };
          setCertificates(cData.certificates || []);
        }
        if (stuRes.ok) {
          const sData = (await stuRes.json()) as { students: StudentOption[] };
          setStudents(sData.students || []);
        }
      }
    }
    void init();
    return () => {
      active = false;
    };
  }, []);

  async function handleIssue(e: React.FormEvent) {
    e.preventDefault();
    setIssueError(null);
    setNewlyIssued(null);
    setIssuing(true);

    try {
      const res = await fetch("/api/certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentName,
          studentEmail,
          studentRollId,
          degreeTitle,
          department,
          gradeOrHonors,
          issueDate,
        }),
      });
      const data = (await res.json()) as {
        certificate?: CertificateRecord;
        error?: string;
      };
      if (!res.ok || !data.certificate) {
        setIssueError(data.error || "Failed to publish certificate.");
        return;
      }

      setNewlyIssued(data.certificate);
      await loadData();
    } catch {
      setIssueError("Network error while publishing certificate.");
    } finally {
      setIssuing(false);
    }
  }

  async function handleRevoke(certId: string) {
    setRevokingBusy(true);
    try {
      const res = await fetch(
        `/api/certificates/${encodeURIComponent(certId)}/revoke`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            reason: revokeReason.trim() || "Revoked by issuing registrar",
          }),
        }
      );
      if (res.ok) {
        setRevokingId(null);
        setRevokeReason("");
        await loadData();
      }
    } finally {
      setRevokingBusy(false);
    }
  }

  if (!authChecked) {
    return (
      <div className="bg-[#FFFFFF] border border-[#DCD9D0] rounded-lg p-8 text-sm text-[#4A524F]">
        Loading university registrar desk...
      </div>
    );
  }

  if (!user || user.role !== "UNIVERSITY") {
    return (
      <div className="space-y-4">
        {user ? (
          <div className="bg-[#FDF5E7] border border-[#EBD1A0] rounded-md px-4 py-3 text-sm text-[#9A5B0B]">
            Currently signed in as <strong>{user.name}</strong> ({user.role}). Sign in with a University Issuer profile below to publish certificates.
          </div>
        ) : null}
        <DemoLoginPanel
          title="University Registrar Sign In"
          subtitle="Authorized universities sign in here to generate official PDFs, compute SHA-256 digests, and anchor student certificates onto Ethereum."
          filterRoles={["UNIVERSITY"]}
          redirectTo="/university"
          onSuccess={loadData}
        />
      </div>
    );
  }

  const filteredCertificates = certificates.filter((c) => {
    const matchesQuery =
      !searchTerm.trim() ||
      c.certId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.degreeTitle.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "ALL" ||
      (statusFilter === "ACTIVE" && !c.revoked) ||
      (statusFilter === "REVOKED" && c.revoked);
    return matchesQuery && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* University Header */}
      <section className="bg-[#FFFFFF] border border-[#DCD9D0] rounded-lg p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-md bg-[#142925] text-[#F7F6F2] flex items-center justify-center shrink-0 font-bold text-sm">
            {user.universityCode || "UNI"}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-semibold text-[#171C1A]">
                {user.organization}
              </h1>
              <span
                className={`text-xs font-semibold px-2 py-0.5 rounded border ${
                  user.authorized
                    ? "bg-[#EAF6F0] text-[#0F6B43] border-[#B8DFCA]"
                    : "bg-[#FDF5E7] text-[#9A5B0B] border-[#EBD1A0]"
                }`}
              >
                {user.authorized
                  ? "AUTHORIZED ON-CHAIN"
                  : "PENDING GOVERNANCE APPROVAL"}
              </span>
            </div>
            <div className="text-sm text-[#4A524F] mt-0.5">
              {user.name} · {user.universityCountry || "International"}
            </div>
          </div>
        </div>

        <div className="bg-[#FAF9F5] border border-[#DCD9D0] rounded-md px-3.5 py-2 text-xs">
          <div className="text-[#666E6A]">Institutional Ethereum Signer</div>
          <div className="font-mono-code text-[#142925] mt-0.5">
            {user.walletAddress}
          </div>
        </div>
      </section>

      {!user.authorized ? (
        <div className="bg-[#FDF5E7] border border-[#EBD1A0] rounded-lg p-4 flex items-start gap-3 text-sm text-[#9A5B0B]">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <strong>Pending Smart Contract Authorization:</strong> A Governance Admin must authorize this university in{" "}
            <code className="font-mono-code">/admin</code> before it can call{" "}
            <code className="font-mono-code">issueCertificate</code> on-chain.
          </div>
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Publish New Certificate Form */}
        <section className="lg:col-span-5 bg-[#FFFFFF] border border-[#DCD9D0] rounded-lg p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-[#EAE7DF]">
            <FilePlus2 className="w-4 h-4 text-[#164A8A]" />
            <h2 className="text-base font-semibold text-[#171C1A]">
              Publish Student Certificate
            </h2>
          </div>

          {students.length > 0 ? (
            <div>
              <label
                htmlFor="stu-preset"
                className="block text-xs font-semibold text-[#4A524F] mb-1.5"
              >
                Quick-Fill Registered Student
              </label>
              <select
                id="stu-preset"
                value=""
                onChange={(e) => {
                  const chosen = students.find((s) => s.email === e.target.value);
                  if (chosen) {
                    setStudentName(chosen.name);
                    setStudentEmail(chosen.email);
                  }
                }}
                className="w-full px-3 py-2 text-sm bg-[#FAF9F5] border border-[#DCD9D0] rounded-md text-[#171C1A]"
              >
                <option value="">Select a registered student (or enter custom below)</option>
                {students.map((s) => (
                  <option key={s.id} value={s.email}>
                    {s.name} ({s.email})
                  </option>
                ))}
              </select>
            </div>
          ) : null}

          <form onSubmit={handleIssue} className="space-y-3.5">
            <div>
              <label
                htmlFor="issue-sname"
                className="block text-xs font-semibold text-[#171C1A] mb-1"
              >
                Student Full Name
              </label>
              <input
                id="issue-sname"
                type="text"
                required
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-[#DCD9D0] rounded-md"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="issue-semail"
                  className="block text-xs font-semibold text-[#171C1A] mb-1"
                >
                  Student Email
                </label>
                <input
                  id="issue-semail"
                  type="email"
                  required
                  value={studentEmail}
                  onChange={(e) => setStudentEmail(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-[#DCD9D0] rounded-md"
                />
              </div>
              <div>
                <label
                  htmlFor="issue-sroll"
                  className="block text-xs font-semibold text-[#171C1A] mb-1"
                >
                  Student Registry ID
                </label>
                <input
                  id="issue-sroll"
                  type="text"
                  required
                  value={studentRollId}
                  onChange={(e) => setStudentRollId(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono-code bg-[#FFFFFF] border border-[#DCD9D0] rounded-md"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="issue-degree"
                className="block text-xs font-semibold text-[#171C1A] mb-1"
              >
                Degree / Certificate Title
              </label>
              <input
                id="issue-degree"
                type="text"
                required
                value={degreeTitle}
                onChange={(e) => setDegreeTitle(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-[#DCD9D0] rounded-md"
              />
            </div>

            <div>
              <label
                htmlFor="issue-dept"
                className="block text-xs font-semibold text-[#171C1A] mb-1"
              >
                Department / Faculty
              </label>
              <input
                id="issue-dept"
                type="text"
                required
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-[#DCD9D0] rounded-md"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="issue-grade"
                  className="block text-xs font-semibold text-[#171C1A] mb-1"
                >
                  Standing / Honors
                </label>
                <input
                  id="issue-grade"
                  type="text"
                  required
                  value={gradeOrHonors}
                  onChange={(e) => setGradeOrHonors(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-[#DCD9D0] rounded-md"
                />
              </div>
              <div>
                <label
                  htmlFor="issue-date"
                  className="block text-xs font-semibold text-[#171C1A] mb-1"
                >
                  Issue Date
                </label>
                <input
                  id="issue-date"
                  type="date"
                  required
                  value={issueDate}
                  onChange={(e) => setIssueDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm tabular-nums bg-[#FFFFFF] border border-[#DCD9D0] rounded-md"
                />
              </div>
            </div>

            {issueError ? (
              <div className="text-xs font-medium text-[#B42318] bg-[#FEF1F0] border border-[#F3C1BC] rounded-md px-3 py-2">
                {issueError}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={issuing || !user.authorized}
              className="w-full py-2.5 px-4 rounded-md bg-[#164A8A] hover:bg-[#10386B] text-sm font-medium text-[#FFFFFF] cursor-pointer disabled:opacity-50"
            >
              {issuing
                ? "Generating PDF & Anchoring on Ethereum..."
                : "Issue & Anchor Certificate"}
            </button>
          </form>

          {newlyIssued ? (
            <div className="p-4 rounded-md bg-[#EAF6F0] border border-[#B8DFCA] space-y-2 text-xs">
              <div className="flex items-center gap-2 font-semibold text-[#0F6B43]">
                <CheckCircle2 className="w-4 h-4" />
                <span>Anchored on Blockchain: {newlyIssued.certId}</span>
              </div>
              <div className="text-[#171C1A] break-all">
                Tx: <span className="font-mono-code">{newlyIssued.txHash}</span>{" "}
                (Block <span className="font-mono-code">#{newlyIssued.blockNumber}</span>)
              </div>
              <div className="pt-1 flex flex-wrap gap-2">
                <a
                  href={`/api/certificates/${encodeURIComponent(newlyIssued.certId)}/pdf`}
                  className="px-2.5 py-1 rounded bg-[#0F6B43] text-[#FFFFFF] font-medium inline-flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PDF</span>
                </a>
                <a
                  href={`/verify?id=${encodeURIComponent(newlyIssued.certId)}`}
                  className="px-2.5 py-1 rounded bg-[#FFFFFF] border border-[#B8DFCA] text-[#0F6B43] font-medium"
                >
                  Open Verify View
                </a>
              </div>
            </div>
          ) : null}
        </section>

        {/* Issued Certificates Ledger Table */}
        <section className="lg:col-span-7 bg-[#FFFFFF] border border-[#DCD9D0] rounded-lg overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-[#DCD9D0] flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FAF9F5]">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#142925]" />
              <h2 className="text-base font-semibold text-[#171C1A]">
                Issued Certificate Ledger ({filteredCertificates.length})
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#666E6A] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search ID or student..."
                  className="pl-8 pr-3 py-1.5 text-xs bg-[#FFFFFF] border border-[#DCD9D0] rounded-md w-48"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value as "ALL" | "ACTIVE" | "REVOKED"
                  )
                }
                className="px-2.5 py-1.5 text-xs bg-[#FFFFFF] border border-[#DCD9D0] rounded-md"
              >
                <option value="ALL">All Statuses</option>
                <option value="ACTIVE">Active Only</option>
                <option value="REVOKED">Revoked Only</option>
              </select>
            </div>
          </div>

          {filteredCertificates.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#4A524F]">
              No matching certificates found for your university.
            </div>
          ) : (
            <div className="divide-y divide-[#EAE7DF]">
              {filteredCertificates.map((cert) => (
                <div key={cert.certId} className="p-4 sm:p-5 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-code text-xs font-semibold text-[#142925] bg-[#EFEDE6] px-2 py-0.5 rounded">
                          {cert.certId}
                        </span>
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${
                            cert.revoked
                              ? "bg-[#FEF1F0] text-[#B42318] border-[#F3C1BC]"
                              : "bg-[#EAF6F0] text-[#0F6B43] border-[#B8DFCA]"
                          }`}
                        >
                          {cert.revoked ? "REVOKED" : "ACTIVE"}
                        </span>
                        {cert.recoveredFromChain ? (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded border bg-[#FDF5E7] text-[#9A5B0B] border-[#EBD1A0]">
                            ON-CHAIN ONLY (DB ROW MISSING)
                          </span>
                        ) : null}
                      </div>
                      <h3 className="text-sm font-semibold text-[#171C1A] mt-1.5">
                        {cert.studentName} — {cert.degreeTitle}
                      </h3>
                      <div className="text-xs text-[#4A524F] mt-0.5">
                        {cert.studentEmail} · Roll: {cert.studentRollId} · Issued{" "}
                        <span className="tabular-nums">{cert.issueDate}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {!cert.recoveredFromChain ? (
                        <a
                          href={`/api/certificates/${encodeURIComponent(cert.certId)}/pdf`}
                          className="px-2.5 py-1.5 rounded border border-[#DCD9D0] hover:bg-[#FAF9F5] text-xs font-medium text-[#171C1A] inline-flex items-center gap-1"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>PDF</span>
                        </a>
                      ) : null}
                      {!cert.revoked ? (
                        <button
                          type="button"
                          onClick={() =>
                            setRevokingId((prev) =>
                              prev === cert.certId ? null : cert.certId
                            )
                          }
                          className="px-2.5 py-1.5 rounded border border-[#F3C1BC] bg-[#FEF1F0] hover:bg-[#FCE3E1] text-xs font-medium text-[#B42318] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <ShieldAlert className="w-3.5 h-3.5" />
                          <span>Revoke</span>
                        </button>
                      ) : null}
                    </div>
                  </div>

                  <div className="text-[11px] text-[#666E6A] bg-[#FAF9F5] border border-[#EAE7DF] rounded px-2.5 py-1.5 break-all">
                    SHA-256: <span className="font-mono-code">{cert.pdfHash}</span>
                    {cert.blockNumber > 0 ? (
                      <>
                        {" "}
                        · Block{" "}
                        <span className="font-mono-code">#{cert.blockNumber}</span>
                      </>
                    ) : null}
                  </div>

                  {cert.revoked ? (
                    <div className="text-xs text-[#B42318]">
                      <strong>Revocation Reason:</strong> {cert.revokeReason}
                    </div>
                  ) : null}

                  {revokingId === cert.certId ? (
                    <div className="p-3 rounded-md bg-[#FEF1F0] border border-[#F3C1BC] flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={revokeReason}
                        onChange={(e) => setRevokeReason(e.target.value)}
                        placeholder="Reason for on-chain revocation (e.g. Academic audit correction)"
                        className="flex-1 px-3 py-1.5 text-xs bg-[#FFFFFF] border border-[#F3C1BC] rounded"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={revokingBusy}
                          onClick={() => handleRevoke(cert.certId)}
                          className="px-3 py-1.5 rounded bg-[#B42318] text-xs font-medium text-[#FFFFFF] cursor-pointer disabled:opacity-50"
                        >
                          {revokingBusy ? "Revoking..." : "Confirm Revoke"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRevokingId(null);
                            setRevokeReason("");
                          }}
                          className="px-2.5 py-1.5 rounded bg-[#FFFFFF] border border-[#DCD9D0] text-xs text-[#4A524F] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
