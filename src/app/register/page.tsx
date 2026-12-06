"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserPlus } from "lucide-react";
import type { UserRole, VerifierType } from "@/lib/types";

export default function RegisterPage() {
  const router = useRouter();
  const [role, setRole] = useState<UserRole>("STUDENT");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [organization, setOrganization] = useState("");
  const [verifierType, setVerifierType] = useState<VerifierType>("EMPLOYER");
  const [universityCode, setUniversityCode] = useState("");
  const [universityCountry, setUniversityCountry] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          password,
          role,
          organization,
          verifierType: role === "VERIFIER" ? verifierType : undefined,
          universityCode: role === "UNIVERSITY" ? universityCode : undefined,
          universityCountry:
            role === "UNIVERSITY" ? universityCountry : undefined,
        }),
      });
      const data = (await res.json()) as {
        user?: { role: UserRole };
        error?: string;
      };
      if (!res.ok || !data.user) {
        setError(data.error || "Registration failed.");
        return;
      }

      const routeMap: Record<string, string> = {
        STUDENT: "/student",
        VERIFIER: "/verifier",
        UNIVERSITY: "/university",
        ADMIN: "/admin",
      };
      router.push(routeMap[data.user.role] || "/");
      router.refresh();
    } catch {
      setError("Network error during registration.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-xl mx-auto bg-[#FFFFFF] border border-[#DCD9D0] rounded-lg p-6 sm:p-8">
      <div className="flex items-center gap-2 text-[#142925] mb-1">
        <UserPlus className="w-4 h-4" />
        <h1 className="text-xl font-semibold tracking-tight">
          Create a VeriLedger Profile
        </h1>
      </div>
      <p className="text-sm text-[#4A524F] mb-6">
        Register as a student, employer/higher-ed verifier, or university issuer. No blockchain wallet extension required.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[#171C1A] mb-1.5">
            Account Role
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { value: "STUDENT", label: "Student" },
                { value: "VERIFIER", label: "Employer / Verifier" },
                { value: "UNIVERSITY", label: "University" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setRole(opt.value)}
                className={`py-2 px-3 rounded-md text-xs font-semibold border cursor-pointer transition-colors ${
                  role === opt.value
                    ? "bg-[#142925] border-[#142925] text-[#FFFFFF]"
                    : "bg-[#FFFFFF] border-[#DCD9D0] text-[#4A524F] hover:bg-[#FAF9F5]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="reg-name"
              className="block text-xs font-semibold text-[#171C1A] mb-1.5"
            >
              Full Name
            </label>
            <input
              id="reg-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Tariq Mahmood"
              className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-[#DCD9D0] rounded-md"
            />
          </div>
          <div>
            <label
              htmlFor="reg-email"
              className="block text-xs font-semibold text-[#171C1A] mb-1.5"
            >
              Email Address
            </label>
            <input
              id="reg-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@organization.edu"
              className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-[#DCD9D0] rounded-md"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="reg-org"
            className="block text-xs font-semibold text-[#171C1A] mb-1.5"
          >
            {role === "UNIVERSITY"
              ? "University Full Name"
              : role === "VERIFIER"
                ? "Company or Admissions Institution"
                : "Primary University (Optional)"}
          </label>
          <input
            id="reg-org"
            type="text"
            required={role !== "STUDENT"}
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            placeholder={
              role === "UNIVERSITY"
                ? "e.g. Pacific Coast University"
                : role === "VERIFIER"
                  ? "e.g. Horizon Labs HR"
                  : "e.g. Aurelia Institute of Technology"
            }
            className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-[#DCD9D0] rounded-md"
          />
        </div>

        {role === "VERIFIER" ? (
          <div>
            <label
              htmlFor="reg-vtype"
              className="block text-xs font-semibold text-[#171C1A] mb-1.5"
            >
              Verifier Organization Type
            </label>
            <select
              id="reg-vtype"
              value={verifierType}
              onChange={(e) => setVerifierType(e.target.value as VerifierType)}
              className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-[#DCD9D0] rounded-md"
            >
              <option value="EMPLOYER">Employer / Hiring Team</option>
              <option value="HIGHER_EDUCATION">
                Higher Education / Graduate Admissions
              </option>
            </select>
          </div>
        ) : null}

        {role === "UNIVERSITY" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="reg-ucode"
                className="block text-xs font-semibold text-[#171C1A] mb-1.5"
              >
                Short University Code
              </label>
              <input
                id="reg-ucode"
                type="text"
                required
                maxLength={6}
                value={universityCode}
                onChange={(e) => setUniversityCode(e.target.value.toUpperCase())}
                placeholder="e.g. PCU"
                className="w-full px-3 py-2 text-sm font-mono-code bg-[#FFFFFF] border border-[#DCD9D0] rounded-md"
              />
            </div>
            <div>
              <label
                htmlFor="reg-ucountry"
                className="block text-xs font-semibold text-[#171C1A] mb-1.5"
              >
                Country
              </label>
              <input
                id="reg-ucountry"
                type="text"
                required
                value={universityCountry}
                onChange={(e) => setUniversityCountry(e.target.value)}
                placeholder="e.g. Canada"
                className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-[#DCD9D0] rounded-md"
              />
            </div>
            <div className="sm:col-span-2 text-xs text-[#9A5B0B] bg-[#FDF5E7] border border-[#EBD1A0] rounded-md px-3 py-2">
              Note: Newly registered universities must be authorized on-chain by the Governance Admin (<code className="font-mono-code">/admin</code>) before publishing certificates.
            </div>
          </div>
        ) : null}

        <div>
          <label
            htmlFor="reg-password"
            className="block text-xs font-semibold text-[#171C1A] mb-1.5"
          >
            Password
          </label>
          <input
            id="reg-password"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 6 characters"
            className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-[#DCD9D0] rounded-md"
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
          className="w-full py-2.5 px-4 rounded-md bg-[#164A8A] hover:bg-[#10386B] text-sm font-medium text-[#FFFFFF] cursor-pointer disabled:opacity-50"
        >
          {loading ? "Creating account..." : "Create Profile"}
        </button>
      </form>

      <div className="mt-5 pt-4 border-t border-[#EAE7DF] flex items-center justify-between text-xs text-[#4A524F]">
        <span>Already have an account?</span>
        <Link href="/login" className="font-semibold text-[#164A8A] hover:underline">
          Sign in instead
        </Link>
      </div>
    </div>
  );
}
