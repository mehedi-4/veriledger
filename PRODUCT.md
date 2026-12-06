# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js (TypeScript) + Tailwind CSS with a local Ethereum blockchain powered by Hardhat + Solidity smart contracts. Zero external API keys, MetaMask, or third-party configuration required for the local demo.

## Users

- **Universities (Issuers):** Academic registrars or authorized university administrators who publish and manage student degree/course certificates on-chain.
- **Students (Certificate Holders):** Graduates or students who sign in to view their verified credentials and download official PDF certificates containing a unique Certificate ID and embedded QR code.
- **Employers & Higher-Education Institutions (Verifiers):** Hiring teams and admissions officers who sign in to their verifier profile and verify an applicant's certificate via Certificate ID, QR code, or uploading the certificate PDF directly.

## Product Purpose

Eliminate slow, manual verification delays between students, employers/higher-education admissions, and issuing universities. Universities anchor cryptographic certificate proofs onto an Ethereum smart contract so verifiers can independently confirm authenticity, issuer identity, student details, and revocation status in seconds.

## Positioning

Three-way frictionless verification—by Certificate ID, QR code (camera/image scan or verification link), or direct PDF file upload (cryptographic SHA-256 file hash matched directly against the on-chain record)—combined with zero-wallet-friction demo onboarding where server-managed Hardhat accounts sign transactions transparently.

## Operating Context

- **Issuance workflow:** Authorized university account signs in -> enters student/degree details -> system generates deterministic official PDF certificate with Certificate ID + verification QR code -> computes SHA-256 hash of the PDF -> records certificate ID, PDF hash, issuer address, student identifier, metadata summary, and issuance timestamp on the Solidity smart contract -> saves PDF & metadata locally for student download.
- **Student workflow:** Student signs in to their profile -> views issued certificates -> downloads the official PDF certificate -> attaches it to job or university applications.
- **Verification workflow:** Employer or higher-education verifier signs in to their verifier profile -> verifies a submitted certificate by typing/pasting the Certificate ID, scanning/uploading the QR code (or opening the QR link), or dropping/uploading the attached PDF file -> portal checks the smart contract and confirms exact match (`VALID`), `TAMPERED` (PDF hash mismatch), `REVOKED`, or `NOT FOUND`, along with on-chain transaction hash, block number, and authorized university details.

## Capabilities and Constraints

- Local Hardhat EVM node + Solidity smart contract (`CertificateRegistry`) with authorized issuer registry (university whitelisting), certificate issuance, revocation, and verification queries.
- Deterministic PDF certificate generation containing human-readable credential details, unique Certificate ID, and scannable QR code; exact PDF SHA-256 hash stored on-chain so uploading the PDF later verifies byte-for-byte integrity.
- Built-in local authentication with seeded demo profiles (Admin, Authorized Universities, Students, Employers/Higher-Ed Verifiers) plus registration support so all roles work immediately without MetaMask or external keys.
- Local SQLite/file persistence for user profiles, generated PDF files, and verification audit logs alongside on-chain truth.
- Explicit local-demo boundary: runs entirely locally (no third-party RPC, IPFS pinning keys, or external email service required).

## Evidence on Hand

Greenfield project in `/home/mehedi/bloc-cert`. Seeded demo universities, students, verifiers, and sample issued certificates will be authored cleanly as clearly labeled local demo fixtures so every workflow works out of the box.

## Product Principles

1. **Cryptographic truth over trust-me UI:** Every verified badge displays the real on-chain proof (contract state, PDF SHA-256 hash match, authorized university address, block/tx reference, and revocation state).
2. **Zero Web3 friction:** Standard email/password login and one-click demo persona switchers; blockchain signing happens cleanly on the local Hardhat network without requiring users to understand MetaMask or gas.
3. **Three equivalent verification paths:** Verifiers can always verify via Certificate ID, QR code (camera scan, QR image upload, or QR URL), or PDF file upload from one unified desk.
4. **Tamper-evident downloads:** The downloaded student PDF IS the exact hashed artifact registered on-chain—altering even a single character invalidates the file verification check.
