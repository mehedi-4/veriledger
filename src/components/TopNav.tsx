"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  GraduationCap,
  LogIn,
  LogOut,
  Menu,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type { PublicUser } from "@/lib/types";

interface ChainStatus {
  ok: boolean;
  blockNumber?: number;
  contractAddress?: string;
}

export function TopNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<PublicUser | null>(null);
  const [chain, setChain] = useState<ChainStatus>({ ok: false });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loadingAuth, setLoadingAuth] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [meRes, healthRes] = await Promise.all([
          fetch("/api/auth/me", { cache: "no-store" }),
          fetch("/api/health", { cache: "no-store" }),
        ]);
        if (active && meRes.ok) {
          const data = (await meRes.json()) as { user: PublicUser | null };
          setUser(data.user);
        }
        if (active && healthRes.ok) {
          const h = (await healthRes.json()) as {
            ok: boolean;
            chain?: { blockNumber: number; contractAddress: string };
          };
          setChain({
            ok: h.ok,
            blockNumber: h.chain?.blockNumber,
            contractAddress: h.chain?.contractAddress,
          });
        }
      } catch {
        // Ignore transient offline error
      } finally {
        if (active) setLoadingAuth(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [pathname]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/login");
    router.refresh();
  }

  const navItems = [
    { href: "/", label: "Overview", icon: null },
    { href: "/verifier", label: "Verifier", icon: ShieldCheck },
    { href: "/student", label: "Student", icon: GraduationCap },
    { href: "/university", label: "University", icon: Building2 },
    { href: "/admin", label: "Governance", icon: SlidersHorizontal },
  ];

  const roleHomeMap: Record<string, string> = {
    UNIVERSITY: "/university",
    STUDENT: "/student",
    VERIFIER: "/verifier",
    ADMIN: "/admin",
  };

  return (
    <header className="bg-[#142925] text-[#F7F6F2] border-b border-[#0E1E1B] sticky top-0 z-40">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 shrink-0">
          <Link
            href="/"
            className="flex items-center gap-2 text-[#F7F6F2] hover:opacity-90 transition-opacity shrink-0"
          >
            <span className="w-8 h-8 rounded-md bg-[#1D3B35] border border-[#9A7B3B] flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-[#E3C88B]" strokeWidth={2} />
            </span>
            <span className="font-semibold tracking-tight text-base">
              VeriLedger
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-0.5 shrink-0" aria-label="Primary">
            {navItems.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-2.5 py-1.5 rounded-md text-sm font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? "bg-[#21423B] text-[#FFFFFF]"
                      : "text-[#C9D6D2] hover:text-[#FFFFFF] hover:bg-[#1B3631]"
                  }`}
                >
                  {Icon ? <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={2} /> : null}
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <div
            className={`px-2.5 py-1 rounded-md text-xs inline-flex items-center gap-2 whitespace-nowrap shrink-0 border ${
              chain.ok
                ? "bg-[#1B3631] border-[#2C554D] text-[#D7E8E3]"
                : "bg-[#3B211E] border-[#6E352F] text-[#F9D2CE]"
            }`}
            title={
              chain.contractAddress
                ? `CertificateRegistry: ${chain.contractAddress}`
                : "Hardhat Local Node Status"
            }
          >
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                chain.ok ? "bg-[#43C78B]" : "bg-[#E25547]"
              }`}
            />
            {chain.ok ? (
              <span>
                Hardhat #31337 · Block{" "}
                <span className="font-mono-code">
                  #{chain.blockNumber ?? 0}
                </span>
              </span>
            ) : (
              <span>Chain Offline</span>
            )}
          </div>

          {!loadingAuth && user ? (
            <div className="flex items-center gap-2.5 pl-2.5 border-l border-[#274841] shrink-0">
              <Link
                href={roleHomeMap[user.role] || "/"}
                className="text-right hover:opacity-90"
              >
                <div className="text-xs font-medium text-[#FFFFFF] leading-tight whitespace-nowrap">
                  {user.name}
                </div>
                <div className="text-[11px] text-[#B8C9C4] leading-tight whitespace-nowrap">
                  {user.role} · {user.organization}
                </div>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="px-2.5 py-1.5 rounded-md bg-[#1D3B35] hover:bg-[#274D45] text-xs font-medium text-[#E5ECEA] inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                title="Sign out"
              >
                <LogOut className="w-3.5 h-3.5 shrink-0" />
                <span>Sign out</span>
              </button>
            </div>
          ) : !loadingAuth ? (
            <div className="flex items-center gap-2 shrink-0">
              <Link
                href="/login"
                className="px-3 py-1.5 rounded-md bg-[#164A8A] hover:bg-[#1E5AA4] text-sm font-medium text-[#FFFFFF] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
              >
                <LogIn className="w-3.5 h-3.5 shrink-0" />
                <span>Sign in</span>
              </Link>
            </div>
          ) : null}
        </div>

        {/* Mobile / Tablet Compact Status + Menu Toggle */}
        <div className="flex lg:hidden items-center gap-2 shrink-0">
          <span
            className={`px-2 py-1 rounded text-[11px] inline-flex items-center gap-1.5 border whitespace-nowrap ${
              chain.ok
                ? "bg-[#1B3631] border-[#2C554D] text-[#D7E8E3]"
                : "bg-[#3B211E] border-[#6E352F] text-[#F9D2CE]"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                chain.ok ? "bg-[#43C78B]" : "bg-[#E25547]"
              }`}
            />
            {chain.ok ? (
              <span className="font-mono-code">#{chain.blockNumber ?? 0}</span>
            ) : (
              <span>Offline</span>
            )}
          </span>
          {!loadingAuth && user ? (
            <span className="px-2 py-1 rounded text-[11px] font-semibold bg-[#21423B] text-[#FFFFFF] whitespace-nowrap">
              {user.role}
            </span>
          ) : null}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="p-2 rounded-md text-[#D7E8E3] hover:bg-[#1B3631]"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="lg:hidden border-t border-[#24433D] bg-[#142925] px-4 py-3 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#C9D6D2] pb-2 border-b border-[#24433D]">
            <span>
              {chain.ok ? (
                <>
                  Hardhat #31337 · Block{" "}
                  <span className="font-mono-code">
                    #{chain.blockNumber ?? 0}
                  </span>
                </>
              ) : (
                "Hardhat Chain Offline"
              )}
            </span>
            {user ? (
              <span className="text-[#FFFFFF] font-medium">
                {user.role}
              </span>
            ) : null}
          </div>
          {navItems.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`block px-3 py-2 rounded-md text-sm font-medium ${
                  active
                    ? "bg-[#21423B] text-[#FFFFFF]"
                    : "text-[#C9D6D2] hover:bg-[#1B3631]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="pt-2 border-t border-[#24433D]">
            {user ? (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  handleLogout();
                }}
                className="w-full text-left px-3 py-2 rounded-md text-sm font-medium text-[#F9D2CE] hover:bg-[#1B3631]"
              >
                Sign out ({user.name})
              </button>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2 rounded-md text-sm font-medium bg-[#164A8A] text-[#FFFFFF] text-center"
              >
                Sign in / Demo Profiles
              </Link>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
