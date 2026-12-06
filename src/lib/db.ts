import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import type {
  CertificateRecord,
  PublicUser,
  UserRole,
  VerificationLogEntry,
  VerificationMethod,
  VerificationStatus,
  VerifierType,
} from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "veriledger.db");

declare global {
  var __veriledgerDb: DatabaseSync | undefined;
}

function initSchema(db: DatabaseSync) {
  db.exec(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL,
      organization TEXT NOT NULL DEFAULT '',
      verifier_type TEXT,
      university_code TEXT,
      university_country TEXT,
      wallet_address TEXT,
      wallet_index INTEGER,
      authorized INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS certificates (
      cert_id TEXT PRIMARY KEY,
      pdf_hash TEXT NOT NULL,
      issuer_user_id TEXT NOT NULL,
      issuer_wallet TEXT NOT NULL,
      university_name TEXT NOT NULL,
      university_code TEXT NOT NULL,
      student_name TEXT NOT NULL,
      student_email TEXT NOT NULL,
      student_roll_id TEXT NOT NULL,
      degree_title TEXT NOT NULL,
      department TEXT NOT NULL,
      grade_or_honors TEXT NOT NULL,
      issue_date TEXT NOT NULL,
      tx_hash TEXT NOT NULL,
      block_number INTEGER NOT NULL,
      contract_address TEXT NOT NULL,
      pdf_path TEXT NOT NULL,
      revoked INTEGER NOT NULL DEFAULT 0,
      revoke_reason TEXT NOT NULL DEFAULT '',
      revoked_tx_hash TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS verification_logs (
      id TEXT PRIMARY KEY,
      verifier_user_id TEXT,
      verifier_name TEXT NOT NULL,
      verifier_org TEXT NOT NULL,
      verifier_type TEXT,
      method TEXT NOT NULL,
      query_input TEXT NOT NULL,
      matched_cert_id TEXT,
      uploaded_pdf_hash TEXT,
      status TEXT NOT NULL,
      summary TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);
}

export function getDb(): DatabaseSync {
  if (!globalThis.__veriledgerDb) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const db = new DatabaseSync(DB_PATH);
    initSchema(db);
    globalThis.__veriledgerDb = db;
  }
  return globalThis.__veriledgerDb;
}

export interface DbUserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  organization: string;
  verifier_type: VerifierType | null;
  university_code: string | null;
  university_country: string | null;
  wallet_address: string | null;
  wallet_index: number | null;
  authorized: number;
  created_at: string;
}

export function toPublicUser(row: DbUserRow): PublicUser {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    organization: row.organization,
    verifierType: row.verifier_type,
    universityCode: row.university_code,
    universityCountry: row.university_country,
    walletAddress: row.wallet_address,
    authorized: row.authorized === 1,
    createdAt: row.created_at,
  };
}

interface DbCertRow {
  cert_id: string;
  pdf_hash: string;
  issuer_user_id: string;
  issuer_wallet: string;
  university_name: string;
  university_code: string;
  student_name: string;
  student_email: string;
  student_roll_id: string;
  degree_title: string;
  department: string;
  grade_or_honors: string;
  issue_date: string;
  tx_hash: string;
  block_number: number;
  contract_address: string;
  pdf_path: string;
  revoked: number;
  revoke_reason: string;
  revoked_tx_hash: string;
  created_at: string;
}

function toCertRecord(row: DbCertRow): CertificateRecord {
  return {
    certId: row.cert_id,
    pdfHash: row.pdf_hash,
    issuerUserId: row.issuer_user_id,
    issuerWallet: row.issuer_wallet,
    universityName: row.university_name,
    universityCode: row.university_code,
    studentName: row.student_name,
    studentEmail: row.student_email,
    studentRollId: row.student_roll_id,
    degreeTitle: row.degree_title,
    department: row.department,
    gradeOrHonors: row.grade_or_honors,
    issueDate: row.issue_date,
    txHash: row.tx_hash,
    blockNumber: row.block_number,
    contractAddress: row.contract_address,
    revoked: row.revoked === 1,
    revokeReason: row.revoke_reason,
    revokedTxHash: row.revoked_tx_hash,
    createdAt: row.created_at,
  };
}

export function getUserByEmail(email: string): DbUserRow | undefined {
  const db = getDb();
  return db
    .prepare("SELECT * FROM users WHERE LOWER(email) = LOWER(?)")
    .get(email.trim()) as DbUserRow | undefined;
}

export function getUserById(id: string): DbUserRow | undefined {
  const db = getDb();
  return db.prepare("SELECT * FROM users WHERE id = ?").get(id) as
    | DbUserRow
    | undefined;
}

export function listUsersByRole(role: UserRole): PublicUser[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM users WHERE role = ? ORDER BY created_at ASC")
    .all(role) as unknown as DbUserRow[];
  return rows.map(toPublicUser);
}

export function listAllUsers(): PublicUser[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM users ORDER BY created_at ASC")
    .all() as unknown as DbUserRow[];
  return rows.map(toPublicUser);
}

export function getAuthorizedUniversities(): DbUserRow[] {
  const db = getDb();
  return db
    .prepare(
      "SELECT * FROM users WHERE role = 'UNIVERSITY' AND authorized = 1 AND wallet_index IS NOT NULL ORDER BY wallet_index ASC"
    )
    .all() as unknown as DbUserRow[];
}

export function getNextAvailableUniversityWalletIndex(): number {
  const db = getDb();
  const rows = db
    .prepare(
      "SELECT wallet_index FROM users WHERE wallet_index IS NOT NULL ORDER BY wallet_index ASC"
    )
    .all() as unknown as Array<{ wallet_index: number }>;
  const used = new Set(rows.map((r) => r.wallet_index));
  for (let i = 1; i <= 19; i++) {
    if (!used.has(i)) return i;
  }
  throw new Error("All 19 demo Hardhat university wallet slots are occupied.");
}

export function insertUser(user: Omit<DbUserRow, "created_at">): PublicUser {
  const db = getDb();
  const createdAt = new Date().toISOString();
  db.prepare(
    `INSERT INTO users (
      id, name, email, password_hash, role, organization, verifier_type,
      university_code, university_country, wallet_address, wallet_index, authorized, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    user.id,
    user.name,
    user.email.trim().toLowerCase(),
    user.password_hash,
    user.role,
    user.organization,
    user.verifier_type,
    user.university_code,
    user.university_country,
    user.wallet_address,
    user.wallet_index,
    user.authorized,
    createdAt
  );
  const created = getUserById(user.id)!;
  return toPublicUser(created);
}

export function updateUniversityAuthorization(
  userId: string,
  authorized: boolean,
  walletAddress?: string,
  walletIndex?: number
) {
  const db = getDb();
  if (walletAddress !== undefined && walletIndex !== undefined) {
    db.prepare(
      "UPDATE users SET authorized = ?, wallet_address = ?, wallet_index = ? WHERE id = ?"
    ).run(authorized ? 1 : 0, walletAddress, walletIndex, userId);
  } else {
    db.prepare("UPDATE users SET authorized = ? WHERE id = ?").run(
      authorized ? 1 : 0,
      userId
    );
  }
}

export function insertCertificate(
  cert: Omit<CertificateRecord, "revoked" | "revokeReason" | "revokedTxHash" | "createdAt"> & {
    pdfPath: string;
    revoked?: boolean;
    revokeReason?: string;
    revokedTxHash?: string;
    createdAt?: string;
  }
) {
  const db = getDb();
  const createdAt = cert.createdAt ?? new Date().toISOString();
  db.prepare(
    `INSERT INTO certificates (
      cert_id, pdf_hash, issuer_user_id, issuer_wallet, university_name, university_code,
      student_name, student_email, student_roll_id, degree_title, department, grade_or_honors,
      issue_date, tx_hash, block_number, contract_address, pdf_path,
      revoked, revoke_reason, revoked_tx_hash, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    cert.certId,
    cert.pdfHash,
    cert.issuerUserId,
    cert.issuerWallet,
    cert.universityName,
    cert.universityCode,
    cert.studentName,
    cert.studentEmail.trim().toLowerCase(),
    cert.studentRollId,
    cert.degreeTitle,
    cert.department,
    cert.gradeOrHonors,
    cert.issueDate,
    cert.txHash,
    cert.blockNumber,
    cert.contractAddress,
    cert.pdfPath,
    cert.revoked ? 1 : 0,
    cert.revokeReason ?? "",
    cert.revokedTxHash ?? "",
    createdAt
  );
}

export function updateCertificateChainMeta(
  certId: string,
  txHash: string,
  blockNumber: number,
  contractAddress: string,
  revokedTxHash?: string
) {
  const db = getDb();
  if (revokedTxHash !== undefined) {
    db.prepare(
      "UPDATE certificates SET tx_hash = ?, block_number = ?, contract_address = ?, revoked_tx_hash = ? WHERE cert_id = ?"
    ).run(txHash, blockNumber, contractAddress, revokedTxHash, certId);
  } else {
    db.prepare(
      "UPDATE certificates SET tx_hash = ?, block_number = ?, contract_address = ? WHERE cert_id = ?"
    ).run(txHash, blockNumber, contractAddress, certId);
  }
}

export function markCertificateRevoked(
  certId: string,
  reason: string,
  revokedTxHash: string
) {
  const db = getDb();
  db.prepare(
    "UPDATE certificates SET revoked = 1, revoke_reason = ?, revoked_tx_hash = ? WHERE cert_id = ?"
  ).run(reason, revokedTxHash, certId);
}

export function getCertificateRowById(certId: string): DbCertRow | undefined {
  const db = getDb();
  return db
    .prepare("SELECT * FROM certificates WHERE cert_id = ?")
    .get(certId) as DbCertRow | undefined;
}

export function getCertificateById(certId: string): CertificateRecord | undefined {
  const row = getCertificateRowById(certId);
  return row ? toCertRecord(row) : undefined;
}

export function listAllCertificateRows(): DbCertRow[] {
  const db = getDb();
  return db
    .prepare("SELECT * FROM certificates ORDER BY created_at ASC")
    .all() as unknown as DbCertRow[];
}

export function listCertificatesByStudentEmail(email: string): CertificateRecord[] {
  const db = getDb();
  const rows = db
    .prepare(
      "SELECT * FROM certificates WHERE LOWER(student_email) = LOWER(?) ORDER BY created_at DESC"
    )
    .all(email.trim()) as unknown as DbCertRow[];
  return rows.map(toCertRecord);
}

export function listCertificatesByIssuer(issuerUserId: string): CertificateRecord[] {
  const db = getDb();
  const rows = db
    .prepare(
      "SELECT * FROM certificates WHERE issuer_user_id = ? ORDER BY created_at DESC"
    )
    .all(issuerUserId) as unknown as DbCertRow[];
  return rows.map(toCertRecord);
}

export function listAllCertificates(): CertificateRecord[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM certificates ORDER BY created_at DESC")
    .all() as unknown as DbCertRow[];
  return rows.map(toCertRecord);
}

export function countCertificatesForCode(code: string): number {
  const db = getDb();
  const row = db
    .prepare("SELECT COUNT(*) as count FROM certificates WHERE university_code = ?")
    .get(code) as { count: number };
  return row?.count ?? 0;
}

export function insertVerificationLog(entry: {
  id: string;
  verifierUserId: string | null;
  verifierName: string;
  verifierOrg: string;
  verifierType: string | null;
  method: VerificationMethod;
  queryInput: string;
  matchedCertId: string | null;
  uploadedPdfHash: string | null;
  status: VerificationStatus;
  summary: string;
}) {
  const db = getDb();
  db.prepare(
    `INSERT INTO verification_logs (
      id, verifier_user_id, verifier_name, verifier_org, verifier_type,
      method, query_input, matched_cert_id, uploaded_pdf_hash, status, summary, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    entry.id,
    entry.verifierUserId,
    entry.verifierName,
    entry.verifierOrg,
    entry.verifierType,
    entry.method,
    entry.queryInput,
    entry.matchedCertId,
    entry.uploadedPdfHash,
    entry.status,
    entry.summary,
    new Date().toISOString()
  );
}

interface DbLogRow {
  id: string;
  verifier_user_id: string | null;
  verifier_name: string;
  verifier_org: string;
  verifier_type: string | null;
  method: VerificationMethod;
  query_input: string;
  matched_cert_id: string | null;
  uploaded_pdf_hash: string | null;
  status: VerificationStatus;
  summary: string;
  created_at: string;
}

export function listVerificationLogs(verifierUserId?: string): VerificationLogEntry[] {
  const db = getDb();
  const rows = (
    verifierUserId
      ? db
          .prepare(
            "SELECT * FROM verification_logs WHERE verifier_user_id = ? ORDER BY created_at DESC LIMIT 50"
          )
          .all(verifierUserId)
      : db
          .prepare(
            "SELECT * FROM verification_logs ORDER BY created_at DESC LIMIT 50"
          )
          .all()
  ) as unknown as DbLogRow[];

  return rows.map((r) => ({
    id: r.id,
    verifierUserId: r.verifier_user_id,
    verifierName: r.verifier_name,
    verifierOrg: r.verifier_org,
    verifierType: r.verifier_type,
    method: r.method,
    queryInput: r.query_input,
    matchedCertId: r.matched_cert_id,
    uploadedPdfHash: r.uploaded_pdf_hash,
    status: r.status,
    summary: r.summary,
    createdAt: r.created_at,
  }));
}
