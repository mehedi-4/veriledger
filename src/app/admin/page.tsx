"use client";

import React, { useEffect, useState } from "react";
import { Building2, CheckCircle2, PlusCircle, SlidersHorizontal } from "lucide-react";
import { DemoLoginPanel } from "@/components/DemoLoginPanel";
import type { PublicUser } from "@/lib/types";

interface ChainTelemetry {
  contractAddress: string;
  blockNumber: number;
  totalCertificatesOnChain: number;
  registeredUniversityWallets: number;
}

export default function AdminPage() {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [universities, setUniversities] = useState<PublicUser[]>([]);
  const [chain, setChain] = useState<ChainTelemetry | null>(null);

  const [organization, setOrganization] = useState("");
  const [universityCode, setUniversityCode] = useState("");
  const [universityCountry, setUniversityCountry] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  async function loadAdminData() {
    const [meRes, healthRes] = await Promise.all([
      fetch("/api/auth/me", { cache: "no-store" }),
      fetch("/api/health", { cache: "no-store" }),
    ]);

    const meData = (await meRes.json()) as { user: PublicUser | null };
    setUser(meData.user);
    setAuthChecked(true);

    if (healthRes.ok) {
      const h = (await healthRes.json()) as { chain?: ChainTelemetry };
      if (h.chain) setChain(h.chain);
    }

    if (meData.user?.role === "ADMIN") {
      const uniRes = await fetch("/api/admin/universities", {
        cache: "no-store",
      });
      if (uniRes.ok) {
        const uData = (await uniRes.json()) as { universities: PublicUser[] };
        setUniversities(uData.universities || []);
      }
    }
  }

  useEffect(() => {
    let active = true;
    async function init() {
      const [meRes, healthRes] = await Promise.all([
        fetch("/api/auth/me", { cache: "no-store" }),
        fetch("/api/health", { cache: "no-store" }),
      ]);
      if (!active) return;

      const meData = (await meRes.json()) as { user: PublicUser | null };
      setUser(meData.user);
      setAuthChecked(true);

      if (healthRes.ok) {
        const h = (await healthRes.json()) as { chain?: ChainTelemetry };
        if (h.chain) setChain(h.chain);
      }

      if (meData.user?.role === "ADMIN") {
        const uniRes = await fetch("/api/admin/universities", {
          cache: "no-store",
        });
        if (active && uniRes.ok) {
          const uData = (await uniRes.json()) as { universities: PublicUser[] };
          setUniversities(uData.universities || []);
        }
      }
    }
    void init();
    return () => {
      active = false;
    };
  }, []);

  async function handleCreateUniversity(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFeedback(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/universities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "CREATE",
          organization,
          universityCode,
          universityCountry,
          name,
          email,
        }),
      });
      const data = (await res.json()) as {
        university?: PublicUser;
        txHash?: string;
        error?: string;
      };
      if (!res.ok || !data.university) {
        setError(data.error || "Failed to register university.");
        return;
      }

      setFeedback(
        `Registered & authorized ${data.university.organization} on-chain (Tx: ${data.txHash}). Demo password: Demo1234!`
      );
      setOrganization("");
      setUniversityCode("");
      setUniversityCountry("");
      setName("");
      setEmail("");
      await loadAdminData();
    } catch {
      setError("Network error while registering university.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleAuth(userId: string, nextAuthorized: boolean) {
    setTogglingId(userId);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/universities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "TOGGLE_AUTH",
          userId,
          authorized: nextAuthorized,
        }),
      });
      const data = (await res.json()) as { txHash?: string; error?: string };
      if (!res.ok) {
        setError(data.error || "Failed to update authorization.");
        return;
      }
      setFeedback(`Updated university authorization on-chain (Tx: ${data.txHash}).`);
      await loadAdminData();
    } finally {
      setTogglingId(null);
    }
  }

  if (!authChecked) {
    return (
      <div className="bg-[#FFFFFF] border border-[#DCD9D0] rounded-lg p-8 text-sm text-[#4A524F]">
        Loading governance console...
      </div>
    );
  }

  if (!user || user.role !== "ADMIN") {
    return (
      <div className="space-y-4">
        {user ? (
          <div className="bg-[#FDF5E7] border border-[#EBD1A0] rounded-md px-4 py-3 text-sm text-[#9A5B0B]">
            Currently signed in as <strong>{user.name}</strong> ({user.role}). Sign in with the Governance Admin account to manage authorized universities.
          </div>
        ) : null}
        <DemoLoginPanel
          title="Registry Governance Sign In"
          subtitle="Consortium Governance Admin controls which university Ethereum addresses are authorized on CertificateRegistry.sol."
          filterRoles={["ADMIN"]}
          redirectTo="/admin"
          onSuccess={loadAdminData}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="bg-[#FFFFFF] border border-[#DCD9D0] rounded-lg p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-md bg-[#142925] text-[#F7F6F2] flex items-center justify-center shrink-0">
            <SlidersHorizontal className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-[#171C1A]">
              Registry Governance Console
            </h1>
            <p className="text-sm text-[#4A524F] mt-0.5">
              Authorize or suspend university signing addresses on{" "}
              <code className="font-mono-code text-xs bg-[#EFEDE6] px-1.5 py-0.5 rounded">
                {chain?.contractAddress || "CertificateRegistry"}
              </code>
            </p>
          </div>
        </div>
        {chain ? (
          <div className="flex flex-wrap gap-3 text-xs">
            <div className="px-3 py-2 rounded bg-[#FAF9F5] border border-[#DCD9D0]">
              <div className="text-[#666E6A]">Block Height</div>
              <div className="font-mono-code font-semibold text-sm text-[#171C1A]">
                #{chain.blockNumber}
              </div>
            </div>
            <div className="px-3 py-2 rounded bg-[#FAF9F5] border border-[#DCD9D0]">
              <div className="text-[#666E6A]">On-Chain Certs</div>
              <div className="tabular-nums font-semibold text-sm text-[#171C1A]">
                {chain.totalCertificatesOnChain}
              </div>
            </div>
          </div>
        ) : null}
      </section>

      {feedback ? (
        <div className="bg-[#EAF6F0] border border-[#B8DFCA] text-[#0F6B43] rounded-md px-4 py-3 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span className="break-all">{feedback}</span>
        </div>
      ) : null}

      {error ? (
        <div className="bg-[#FEF1F0] border border-[#F3C1BC] text-[#B42318] rounded-md px-4 py-3 text-sm">
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 bg-[#FFFFFF] border border-[#DCD9D0] rounded-lg p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-[#EAE7DF]">
            <PlusCircle className="w-4 h-4 text-[#164A8A]" />
            <h2 className="text-base font-semibold text-[#171C1A]">
              Onboard &amp; Authorize University
            </h2>
          </div>

          <form onSubmit={handleCreateUniversity} className="space-y-3.5">
            <div>
              <label
                htmlFor="adm-org"
                className="block text-xs font-semibold text-[#171C1A] mb-1"
              >
                University Name
              </label>
              <input
                id="adm-org"
                type="text"
                required
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="e.g. Kyoto Imperial Polytechnic"
                className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-[#DCD9D0] rounded-md"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="adm-code"
                  className="block text-xs font-semibold text-[#171C1A] mb-1"
                >
                  Code
                </label>
                <input
                  id="adm-code"
                  type="text"
                  required
                  maxLength={6}
                  value={universityCode}
                  onChange={(e) =>
                    setUniversityCode(e.target.value.toUpperCase())
                  }
                  placeholder="KIP"
                  className="w-full px-3 py-2 text-sm font-semibold tracking-wide bg-[#FFFFFF] border border-[#DCD9D0] rounded-md"
                />
              </div>
              <div>
                <label
                  htmlFor="adm-country"
                  className="block text-xs font-semibold text-[#171C1A] mb-1"
                >
                  Country
                </label>
                <input
                  id="adm-country"
                  type="text"
                  required
                  value={universityCountry}
                  onChange={(e) => setUniversityCountry(e.target.value)}
                  placeholder="Japan"
                  className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-[#DCD9D0] rounded-md"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="adm-rname"
                className="block text-xs font-semibold text-[#171C1A] mb-1"
              >
                Registrar Name
              </label>
              <input
                id="adm-rname"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Dr. Kenji Sato"
                className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-[#DCD9D0] rounded-md"
              />
            </div>

            <div>
              <label
                htmlFor="adm-remail"
                className="block text-xs font-semibold text-[#171C1A] mb-1"
              >
                Registrar Email
              </label>
              <input
                id="adm-remail"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="registrar@kip.edu"
                className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-[#DCD9D0] rounded-md"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-md bg-[#164A8A] hover:bg-[#10386B] text-sm font-medium text-[#FFFFFF] cursor-pointer disabled:opacity-50"
            >
              {submitting
                ? "Assigning Wallet & Registering On-Chain..."
                : "Register & Authorize On-Chain"}
            </button>
          </form>
        </section>

        <section className="lg:col-span-7 bg-[#FFFFFF] border border-[#DCD9D0] rounded-lg overflow-hidden">
          <div className="px-5 py-3.5 bg-[#FAF9F5] border-b border-[#DCD9D0] flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#142925]" />
            <h2 className="text-sm font-semibold text-[#171C1A]">
              Registered Universities ({universities.length})
            </h2>
          </div>

          <div className="divide-y divide-[#EAE7DF]">
            {universities.map((uni) => (
              <div
                key={uni.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-sm text-[#171C1A]">
                      {uni.organization}
                    </span>
                    <span className="text-xs font-semibold tracking-wide bg-[#EFEDE6] text-[#142925] px-1.5 py-0.5 rounded">
                      {uni.universityCode}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${
                        uni.authorized
                          ? "bg-[#EAF6F0] text-[#0F6B43] border-[#B8DFCA]"
                          : "bg-[#FDF5E7] text-[#9A5B0B] border-[#EBD1A0]"
                      }`}
                    >
                      {uni.authorized ? "AUTHORIZED" : "SUSPENDED / PENDING"}
                    </span>
                  </div>
                  <div className="text-xs text-[#4A524F]">
                    {uni.name} ({uni.email}) · {uni.universityCountry}
                  </div>
                  <div className="text-[11px] text-[#666E6A] break-all">
                    Wallet:{" "}
                    <span className="font-mono-code">{uni.walletAddress}</span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={togglingId === uni.id}
                  onClick={() => handleToggleAuth(uni.id, !uni.authorized)}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-medium border cursor-pointer shrink-0 disabled:opacity-50 ${
                    uni.authorized
                      ? "bg-[#FEF1F0] border-[#F3C1BC] text-[#B42318] hover:bg-[#FCE3E1]"
                      : "bg-[#EAF6F0] border-[#B8DFCA] text-[#0F6B43] hover:bg-[#D7EFE3]"
                  }`}
                >
                  {togglingId === uni.id
                    ? "Updating..."
                    : uni.authorized
                      ? "Suspend On-Chain"
                      : "Authorize On-Chain"}
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
