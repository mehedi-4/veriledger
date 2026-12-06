# VeriLedger — Decentralized Academic Certificate Verification

VeriLedger is a local full-stack Ethereum + Next.js demonstration of a decentralized academic credential verification system:

- **Universities (Issuers)** log in, generate official PDF certificates embedded with a unique Certificate ID and verification QR code, compute each PDF's SHA-256 digest, and anchor the immutable credential proof onto a Solidity smart contract (`CertificateRegistry`).
- **Students (Holders)** log in to their profile to view issued credentials and download the exact official PDF (plus standalone QR PNG) to attach to job or graduate-school applications.
- **Employers & Higher-Education Institutions (Verifiers)** log in to their profile and verify submitted certificates in three equivalent ways:
  1. **Certificate ID** lookup against the smart contract
  2. **QR Code** (live camera scan, QR PNG/JPG upload, or verification URL `/verify?id=...`)
  3. **Direct Certificate PDF Upload** (hashes the uploaded PDF bytes in SHA-256 to verify exact integrity and detect post-issuance tampering)

Zero MetaMask setup, API keys, or third-party configuration required.

---

## Quick Start (One Command)

> **Prerequisites:** Node.js `>= 22.5` (tested on Node `v24`, required for built-in `node:sqlite`) and `npm`.

```bash
npm install
npm run demo
```

Then open **http://localhost:3000** in your browser.

`npm run demo` automatically:
1. Compiles `contracts/CertificateRegistry.sol` (if not already compiled).
2. Starts a local Hardhat EVM node on `http://127.0.0.1:8545` (`chainId: 31337`).
3. Starts the Next.js portal on `http://localhost:3000`.
4. On first request, deploys `CertificateRegistry`, authorizes seeded universities on-chain, generates initial sample PDFs, anchors them onto the local blockchain, and stores local profile/receipt metadata in `data/veriledger.db`.

---

## Demo Accounts (Password: `Demo1234!`)

One-click demo sign-in buttons are built directly into `/login` and the Overview launchpad (`/`):

| Role | Account | Organization |
| :--- | :--- | :--- |
| University Issuer | `registrar@aurelia.edu` | Aurelia Institute of Technology (`AIT`) |
| University Issuer | `registrar@crestwood.edu` | Crestwood National University (`CNU`) |
| Student | `nadia.rahman@student.aurelia.edu` | Nadia Rahman |
| Student | `daniel.okafor@student.crestwood.edu` | Daniel Okafor |
| Employer Verifier | `talent@meridiansystems.io` | Meridian Systems GmbH |
| Higher-Ed Verifier | `admissions@nordictech.edu` | Nordic Tech Graduate School |
| Network Governance Admin | `admin@veriledger.local` | VeriLedger Consortium |

---

## Useful Commands

```bash
npm run test:contract   # Run Hardhat Solidity smart contract tests
npm run compile         # Compile contracts/CertificateRegistry.sol
npm run chain           # Start standalone Hardhat node on port 8545
npm run build           # Build production Next.js bundle
npm run lint            # Run ESLint
npm run demo            # Start local Hardhat node + Next.js demo portal
```

---

## Project Structure

- `contracts/CertificateRegistry.sol` — Solidity smart contract managing authorized university wallets, certificate issuance (`certId` + `bytes32 pdfHash`), revocation, and O(1) verification (`verifyById` / `verifyByHash`).
- `test/CertificateRegistry.test.ts` — Hardhat unit tests covering university authorization, issuance, ID/hash lookup, tamper mismatch, duplicate prevention, and revocation.
- `src/lib/blockchain.ts` — Local Hardhat RPC client, deterministic wallet signing (`src/lib/wallets.ts`), auto-deploy & state re-sync, and verification logic.
- `src/lib/pdf.ts` — Deterministic landscape A4 PDF generator (`pdf-lib`), QR PNG generator (`qrcode`), SHA-256 digest computation, and tampered PDF sample builder.
- `src/lib/db.ts` — Built-in Node 24 `node:sqlite` persistence (`data/veriledger.db`) for profiles, certificates, and verifier audit trails.
- `src/app/` — Next.js App Router pages (`/`, `/login`, `/register`, `/student`, `/university`, `/verifier`, `/verify`, `/admin`) and API routes (`src/app/api/**`).
