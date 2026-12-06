"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, KeyRound, UserCheck } from "lucide-react";

interface DemoAccount {
  email: string;
  password: string;
  role: string;
  label: string;
  organization: string;
  verifierType: string | null;
  description: string;
}

interface Props {
  redirectTo?: string;
  onSuccess?: () => void;
  title?: string;
  subtitle?: string;
  filterRoles?: string[];
}

export function DemoLoginPanel({
  redirectTo,
  onSuccess,
  title = "Sign in to VeriLedger",
  subtitle = "Use your institutional, student, or verifier credentials—or launch a pre-seeded local demo profile with one click.",
  filterRoles,
}: Props) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [demoAccounts, setDemoAccounts] = useState<DemoAccount[]>([]);

  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then((data: { demoAccounts?: DemoAccount[] }) => {
        if (data.demoAccounts) {
          setDemoAccounts(data.demoAccounts);
        }
      })
      .catch(() => {});
  }, []);

  const roleDefaultRoute: Record<string, string> = {
    UNIVERSITY: "/university",
    STUDENT: "/student",
    VERIFIER: "/verifier",
    ADMIN: "/admin",
  };

  async function submitLogin(loginEmail: string, loginPassword: string, expectedRole?: string) {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = (await res.json()) as {
        user?: { role: string };
        error?: string;
      };
      if (!res.ok || !data.user) {
        setError(data.error || "Sign in failed.");
        return;
      }

      if (onSuccess) {
        onSuccess();
      }
      const target =
        redirectTo || roleDefaultRoute[expectedRole || data.user.role] || "/";
      router.push(target);
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  }

  const visibleDemoAccounts = filterRoles
    ? demoAccounts.filter((a) => filterRoles.includes(a.role))
    : demoAccounts;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5 bg-[#FFFFFF] border border-[#DCD9D0] rounded-lg p-6">
        <div className="flex items-center gap-2 text-[#142925] mb-1">
          <KeyRound className="w-4 h-4" />
          <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
        </div>
        <p className="text-sm text-[#4A524F] mb-5">{subtitle}</p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitLogin(email, password);
          }}
          className="space-y-4"
        >
          <div>
            <label
              htmlFor="login-email"
              className="block text-xs font-semibold text-[#171C1A] mb-1.5"
            >
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@institution.edu"
              className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-[#DCD9D0] rounded-md text-[#171C1A] placeholder:text-[#5C6460]"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold text-[#171C1A] mb-1.5"
            >
              Password
            </label>
            <input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-[#DCD9D0] rounded-md text-[#171C1A] placeholder:text-[#5C6460]"
            />
          </div>

          {error ? (
            <div className="text-xs font-medium text-[#B42318] bg-[#FEF1F0] border border-[#F3C1BC] rounded-md px-3 py-2">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-md bg-[#164A8A] hover:bg-[#10386B] text-sm font-medium text-[#FFFFFF] transition-colors cursor-pointer disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-[#EAE7DF] flex items-center justify-between text-xs text-[#4A524F]">
          <span>Need a new Student or Verifier account?</span>
          <Link
            href="/register"
            className="font-semibold text-[#164A8A] hover:underline"
          >
            Create profile
          </Link>
        </div>
      </div>

      <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#DCD9D0] rounded-lg p-6">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EAE7DF]">
          <div>
            <h2 className="text-base font-semibold text-[#171C1A] flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-[#0F6B43]" />
              <span>Instant Demo Profiles (Zero Wallet Setup)</span>
            </h2>
            <p className="text-xs text-[#666E6A] mt-0.5">
              Synthetic local accounts pre-configured for each participant role. Password for all:{" "}
              <code className="font-mono-code text-[#171C1A]">Demo1234!</code>
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {visibleDemoAccounts.map((acc) => (
            <button
              key={acc.email}
              type="button"
              disabled={loading}
              onClick={() => submitLogin(acc.email, acc.password, acc.role)}
              className="text-left p-3.5 rounded-md border border-[#DCD9D0] hover:border-[#164A8A] hover:bg-[#FAF9F5] transition-colors flex flex-col justify-between gap-2 cursor-pointer disabled:opacity-50"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#142925] bg-[#EFEDE6] px-2 py-0.5 rounded">
                    {acc.label}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#164A8A] shrink-0" />
                </div>
                <div className="text-xs text-[#4A524F] mt-2 leading-relaxed">
                  {acc.description}
                </div>
              </div>
              <div className="text-[11px] text-[#5C6460] truncate">
                {acc.email}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
