import type { Metadata } from "next";
import { JetBrains_Mono, Public_Sans, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import { TopNav } from "@/components/TopNav";

const publicSans = Public_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "VeriLedger — Decentralized Academic Certificate Verification",
  description:
    "Blockchain-anchored academic credential registry and instant verification portal for universities, students, employers, and higher education.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${publicSans.variable} ${jetbrainsMono.variable} ${sourceSerif.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#171C1A]">
        <TopNav />
        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-7">
          {children}
        </main>
        <footer className="border-t border-[#DCD9D0] bg-[#FFFFFF] mt-12">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#666E6A]">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-[#142925]">VeriLedger</span>
              <span>·</span>
              <span>Local Ethereum Registry (Hardhat EVM · Chain ID 31337)</span>
            </div>
            <div>
              Zero-config demonstration ledger · Synthetic institutions &amp; sample credentials labeled
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
