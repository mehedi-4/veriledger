"use client";

import React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  FileWarning,
  SearchX,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import type { VerificationResult } from "@/lib/types";

interface Props {
  result: VerificationResult;
}

export function VerificationResultCard({ result }: Props) {
  const statusConfig = {
    VALID: {
      title: "Verified Authentic on Blockchain",
      badge: "VALID CREDENTIAL",
      icon: ShieldCheck,
      bannerClass: "bg-[#EAF6F0] border-[#B8DFCA] text-[#0F6B43]",
      badgeClass: "bg-[#0F6B43] text-[#FFFFFF]",
    },
    REVOKED: {
      title: "Certificate Revoked by Issuing University",
      badge: "REVOKED",
      icon: ShieldAlert,
      bannerClass: "bg-[#FEF1F0] border-[#F3C1BC] text-[#B42318]",
      badgeClass: "bg-[#B42318] text-[#FFFFFF]",
    },
    TAMPERED: {
      title: "Tampered PDF Detected — Hash Mismatch",
      badge: "TAMPERED DOCUMENT",
      icon: FileWarning,
      bannerClass: "bg-[#FEF1F0] border-[#F3C1BC] text-[#B42318]",
      badgeClass: "bg-[#B42318] text-[#FFFFFF]",
    },
    NOT_FOUND: {
      title: "No Matching Record on Smart Contract",
      badge: "UNVERIFIED",
      icon: SearchX,
      bannerClass: "bg-[#FDF5E7] border-[#EBD1A0] text-[#9A5B0B]",
      badgeClass: "bg-[#9A5B0B] text-[#FFFFFF]",
    },
  }[result.status];

  const StatusIcon = statusConfig.icon;
  const cert = result.certificate;

  return (
    <section
      key={`${result.verifiedAt}-${result.queriedInput}`}
      aria-label="Verification Result"
      className="verdict-reveal bg-[#FFFFFF] border border-[#DCD9D0] rounded-lg overflow-hidden"
    >
      {/* Status Banner */}
      <div
        className={`px-5 py-4 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${statusConfig.bannerClass}`}
      >
        <div className="flex items-start gap-3">
          <StatusIcon className="w-5 h-5 mt-0.5 shrink-0" strokeWidth={2} />
          <div>
            <h3 className="text-base font-semibold leading-snug">
              {statusConfig.title}
            </h3>
            <p className="text-sm mt-0.5 opacity-90">{result.message}</p>
          </div>
        </div>
        <span
          className={`self-start sm:self-center shrink-0 px-2.5 py-1 rounded text-xs font-semibold tracking-wide ${statusConfig.badgeClass}`}
        >
          {statusConfig.badge}
        </span>
      </div>

      {/* Signature Move: Tri-Check Cryptographic Seal Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#DCD9D0] border-b border-[#DCD9D0] bg-[#FAF9F5]">
        <div className="p-4">
          <div className="text-xs font-medium text-[#666E6A]">
            1. Document Integrity (SHA-256)
          </div>
          <div className="mt-1.5 flex items-center gap-2">
            {result.checks.hashMatched === true ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-[#0F6B43] shrink-0" />
                <span className="text-sm font-semibold text-[#0F6B43]">
                  Byte-for-Byte Match
                </span>
              </>
            ) : result.checks.hashMatched === false ? (
              <>
                <AlertTriangle className="w-4 h-4 text-[#B42318] shrink-0" />
                <span className="text-sm font-semibold text-[#B42318]">
                  {result.status === "TAMPERED"
                    ? "Digest Mismatch"
                    : "Not Anchored"}
                </span>
              </>
            ) : (
              <>
                <CheckCircle2
                  className={`w-4 h-4 shrink-0 ${
                    result.checks.onChainRecordFound
                      ? "text-[#164A8A]"
                      : "text-[#9A5B0B]"
                  }`}
                />
                <span className="text-sm font-medium text-[#171C1A]">
                  {result.checks.onChainRecordFound
                    ? "On-Chain Digest Stored"
                    : "No Hash Located"}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="p-4">
          <div className="text-xs font-medium text-[#666E6A]">
            2. Authorized University Registry
          </div>
          <div className="mt-1.5 flex items-center gap-2">
            {result.checks.issuerAuthorized ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-[#0F6B43] shrink-0" />
                <span className="text-sm font-semibold text-[#0F6B43]">
                  Authorized Signer ({cert?.universityCode})
                </span>
              </>
            ) : (
              <>
                <AlertTriangle className="w-4 h-4 text-[#9A5B0B] shrink-0" />
                <span className="text-sm font-semibold text-[#9A5B0B]">
                  {result.checks.onChainRecordFound
                    ? "Issuer Suspended"
                    : "Unverified Issuer"}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="p-4">
          <div className="text-xs font-medium text-[#666E6A]">
            3. Ledger Revocation Status
          </div>
          <div className="mt-1.5 flex items-center gap-2">
            {!result.checks.onChainRecordFound ? (
              <>
                <SearchX className="w-4 h-4 text-[#9A5B0B] shrink-0" />
                <span className="text-sm font-medium text-[#9A5B0B]">
                  No Record Found
                </span>
              </>
            ) : result.checks.notRevoked ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-[#0F6B43] shrink-0" />
                <span className="text-sm font-semibold text-[#0F6B43]">
                  Active &amp; Unrevoked
                </span>
              </>
            ) : (
              <>
                <ShieldAlert className="w-4 h-4 text-[#B42318] shrink-0" />
                <span className="text-sm font-semibold text-[#B42318]">
                  Revoked by Issuer
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Hash Diff Box when Tampered or PDF Uploaded */}
      {result.uploadedPdfHash ? (
        <div className="p-4 bg-[#FFFFFF] border-b border-[#DCD9D0] space-y-2">
          <div className="text-xs font-semibold text-[#4A524F]">
            Cryptographic File Comparison
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <div className="p-3 rounded-md bg-[#F7F6F2] border border-[#DCD9D0]">
              <div className="text-[11px] font-medium text-[#666E6A]">
                Uploaded PDF SHA-256 Digest
              </div>
              <div className="mt-1 text-xs font-mono-code break-all text-[#171C1A]">
                {result.uploadedPdfHash}
              </div>
            </div>
            <div className="p-3 rounded-md bg-[#F7F6F2] border border-[#DCD9D0]">
              <div className="text-[11px] font-medium text-[#666E6A]">
                Expected On-Chain SHA-256 Digest
              </div>
              <div
                className={`mt-1 text-xs font-mono-code break-all ${
                  result.status === "TAMPERED"
                    ? "text-[#B42318] font-semibold"
                    : "text-[#0F6B43]"
                }`}
              >
                {result.expectedPdfHash || "None registered"}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Credential Details & Blockchain Proof */}
      {cert ? (
        <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[#EAE7DF]">
              <div>
                <h4 className="text-lg font-semibold text-[#171C1A]">
                  {cert.studentName}
                </h4>
                <div className="text-sm text-[#4A524F] mt-0.5">
                  {cert.degreeTitle}
                </div>
              </div>
              <span className="font-mono-code text-xs px-2.5 py-1 rounded bg-[#EFEDE6] text-[#142925] border border-[#DCD9D0]">
                {cert.certId}
              </span>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
              <div>
                <dt className="text-xs text-[#666E6A]">Issuing University</dt>
                <dd className="font-medium text-[#171C1A] mt-0.5">
                  {cert.universityName} ({cert.universityCode})
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#666E6A]">Country</dt>
                <dd className="font-medium text-[#171C1A] mt-0.5">
                  {cert.universityCountry}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#666E6A]">Department / School</dt>
                <dd className="font-medium text-[#171C1A] mt-0.5">
                  {cert.department}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#666E6A]">Honors / Standing</dt>
                <dd className="font-medium text-[#171C1A] mt-0.5">
                  {cert.gradeOrHonors}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#666E6A]">Student Registry ID</dt>
                <dd className="font-mono-code text-xs text-[#171C1A] mt-0.5">
                  {cert.studentRollId}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#666E6A]">Issuance Date</dt>
                <dd className="tabular-nums font-medium text-[#171C1A] mt-0.5">
                  {cert.issueDate}
                </dd>
              </div>
            </dl>

            {cert.revoked ? (
              <div className="p-3 rounded-md bg-[#FEF1F0] border border-[#F3C1BC] text-sm text-[#B42318]">
                <span className="font-semibold">Revocation Reason: </span>
                <span>{cert.revokeReason || "Revoked by issuer"}</span>
              </div>
            ) : null}
          </div>

          <div className="lg:col-span-5 bg-[#FAF9F5] border border-[#DCD9D0] rounded-md p-4 space-y-3">
            <div className="text-xs font-semibold text-[#142925]">
              Ethereum Smart Contract Anchor
            </div>
            <dl className="space-y-2.5 text-xs">
              <div>
                <dt className="text-[#666E6A]">Registry Contract</dt>
                <dd className="font-mono-code break-all text-[#171C1A] mt-0.5">
                  {cert.contractAddress}
                </dd>
              </div>
              <div>
                <dt className="text-[#666E6A]">Issuer Signer Wallet</dt>
                <dd className="font-mono-code break-all text-[#171C1A] mt-0.5">
                  {cert.issuerWallet}
                </dd>
              </div>
              <div>
                <dt className="text-[#666E6A]">Official PDF SHA-256</dt>
                <dd className="font-mono-code break-all text-[#171C1A] mt-0.5">
                  {cert.pdfHash}
                </dd>
              </div>
              {cert.txHash ? (
                <div>
                  <dt className="text-[#666E6A]">Anchor Transaction &amp; Block</dt>
                  <dd className="text-[#171C1A] break-all mt-0.5">
                    <span className="font-mono-code">{cert.txHash}</span> (Block{" "}
                    <span className="font-mono-code">#{cert.blockNumber}</span>)
                  </dd>
                </div>
              ) : null}
            </dl>
          </div>
        </div>
      ) : (
        <div className="p-5 text-sm text-[#4A524F]">
          Queried input:{" "}
          <span className="font-mono-code text-[#171C1A]">
            {result.queriedInput}
          </span>
        </div>
      )}
    </section>
  );
}
