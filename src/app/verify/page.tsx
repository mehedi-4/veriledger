"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, QrCode } from "lucide-react";
import { DemoLoginPanel } from "@/components/DemoLoginPanel";
import { VerificationResultCard } from "@/components/VerificationResultCard";
import type { PublicUser, VerificationResult } from "@/lib/types";

function VerifyContent() {
  const searchParams = useSearchParams();
  const certIdParam = searchParams.get("id")?.trim() || "";

  const [user, setUser] = useState<PublicUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runVerification = useCallback(async (id: string) => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/verify/id", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: id, method: "QR" }),
      });
      const data = (await res.json()) as {
        result?: VerificationResult;
        error?: string;
      };
      if (!res.ok || !data.result) {
        setError(data.error || "Verification lookup failed.");
        return;
      }
      setResult(data.result);
    } catch {
      setError("Network error while checking blockchain registry.");
    } finally {
      setLoading(false);
    }
  }, []);

  const checkAuthAndVerify = useCallback(async () => {
    const meRes = await fetch("/api/auth/me", { cache: "no-store" });
    const meData = (await meRes.json()) as { user: PublicUser | null };
    setUser(meData.user);
    setAuthChecked(true);

    if (meData.user && certIdParam) {
      await runVerification(certIdParam);
    }
  }, [certIdParam, runVerification]);

  useEffect(() => {
    let active = true;
    async function init() {
      const meRes = await fetch("/api/auth/me", { cache: "no-store" });
      const meData = (await meRes.json()) as { user: PublicUser | null };
      if (!active) return;
      setUser(meData.user);
      setAuthChecked(true);

      if (meData.user && certIdParam) {
        setLoading(true);
        setError(null);
        try {
          const res = await fetch("/api/verify/id", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ input: certIdParam, method: "QR" }),
          });
          const data = (await res.json()) as {
            result?: VerificationResult;
            error?: string;
          };
          if (!active) return;
          if (!res.ok || !data.result) {
            setError(data.error || "Verification lookup failed.");
          } else {
            setResult(data.result);
          }
        } catch {
          if (active) setError("Network error while checking blockchain registry.");
        } finally {
          if (active) setLoading(false);
        }
      }
    }
    void init();
    return () => {
      active = false;
    };
  }, [certIdParam]);

  if (!authChecked) {
    return (
      <div className="bg-[#FFFFFF] border border-[#DCD9D0] rounded-lg p-8 text-sm text-[#4A524F]">
        Reading QR verification target...
      </div>
    );
  }

  if (!certIdParam) {
    return (
      <div className="bg-[#FFFFFF] border border-[#DCD9D0] rounded-lg p-8 space-y-4">
        <div className="flex items-center gap-2 text-[#142925]">
          <QrCode className="w-5 h-5" />
          <h1 className="text-xl font-semibold">QR Verification Endpoint</h1>
        </div>
        <p className="text-sm text-[#4A524F]">
          No Certificate ID was supplied in the URL. Open the Verifier Desk to enter an ID, scan a QR code, or upload a certificate PDF.
        </p>
        <Link
          href="/verifier"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#164A8A] text-sm font-medium text-[#FFFFFF]"
        >
          <span>Go to Verifier Desk</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="space-y-5">
        <div className="bg-[#FFFFFF] border border-[#DCD9D0] rounded-lg p-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <QrCode className="w-5 h-5 text-[#164A8A]" />
            <div>
              <div className="text-xs text-[#666E6A]">Queued QR Verification Target</div>
              <div className="font-mono-code text-base font-semibold text-[#142925]">
                {certIdParam}
              </div>
            </div>
          </div>
          <span className="text-xs font-medium text-[#9A5B0B] bg-[#FDF5E7] border border-[#EBD1A0] px-2.5 py-1 rounded">
            Sign in required to log &amp; inspect proof
          </span>
        </div>

        <DemoLoginPanel
          title="Sign in to Verify Certificate"
          subtitle={`Authenticate as an employer or higher-education verifier to immediately inspect and log the blockchain proof for ${certIdParam}.`}
          filterRoles={["VERIFIER", "ADMIN"]}
          redirectTo={`/verify?id=${encodeURIComponent(certIdParam)}`}
          onSuccess={checkAuthAndVerify}
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="bg-[#FFFFFF] border border-[#DCD9D0] rounded-lg p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-[#171C1A]">
            QR Verification Result for{" "}
            <span className="font-mono-code text-[#142925]">{certIdParam}</span>
          </h1>
          <div className="text-xs text-[#4A524F] mt-0.5">
            Verified under profile: {user.name} ({user.organization})
          </div>
        </div>
        <Link
          href="/verifier"
          className="px-3.5 py-2 rounded-md bg-[#142925] text-xs font-medium text-[#FFFFFF] inline-flex items-center gap-1.5"
        >
          <span>Open Full Verifier Desk</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {loading ? (
        <div className="bg-[#FFFFFF] border border-[#DCD9D0] rounded-lg p-8 text-sm text-[#4A524F]">
          Querying Ethereum CertificateRegistry...
        </div>
      ) : null}

      {error ? (
        <div className="bg-[#FEF1F0] border border-[#F3C1BC] text-[#B42318] rounded-md px-4 py-3 text-sm">
          {error}
        </div>
      ) : null}

      {result ? <VerificationResultCard result={result} /> : null}
    </div>
  );
}

export default function VerifyQrDestinationPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-[#FFFFFF] border border-[#DCD9D0] rounded-lg p-8 text-sm text-[#4A524F]">
          Loading verification target...
        </div>
      }
    >
      <VerifyContent />
    </Suspense>
  );
}
