export type UserRole = "ADMIN" | "UNIVERSITY" | "STUDENT" | "VERIFIER";
export type VerifierType = "EMPLOYER" | "HIGHER_EDUCATION";

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  organization: string;
  verifierType: VerifierType | null;
  universityCode: string | null;
  universityCountry: string | null;
  walletAddress: string | null;
  authorized: boolean;
  createdAt: string;
}

export interface CertificateRecord {
  certId: string;
  pdfHash: string;
  issuerUserId: string;
  issuerWallet: string;
  universityName: string;
  universityCode: string;
  studentName: string;
  studentEmail: string;
  studentRollId: string;
  degreeTitle: string;
  department: string;
  gradeOrHonors: string;
  issueDate: string;
  txHash: string;
  blockNumber: number;
  contractAddress: string;
  revoked: boolean;
  revokeReason: string;
  revokedTxHash: string;
  createdAt: string;
  recoveredFromChain?: boolean;
}

export type VerificationStatus = "VALID" | "REVOKED" | "TAMPERED" | "NOT_FOUND";
export type VerificationMethod = "ID" | "QR" | "PDF_UPLOAD";

export interface VerificationResult {
  status: VerificationStatus;
  method: VerificationMethod;
  verifiedAt: string;
  message: string;
  checks: {
    hashMatched: boolean | null;
    issuerAuthorized: boolean;
    notRevoked: boolean;
    onChainRecordFound: boolean;
  };
  uploadedPdfHash?: string;
  expectedPdfHash?: string;
  queriedInput: string;
  certificate?: {
    certId: string;
    pdfHash: string;
    issuerWallet: string;
    universityName: string;
    universityCode: string;
    universityCountry: string;
    universityAuthorized: boolean;
    studentName: string;
    studentRollId: string;
    degreeTitle: string;
    department: string;
    gradeOrHonors: string;
    issueDate: string;
    anchoredAt: number;
    revoked: boolean;
    revokedAt: number;
    revokeReason: string;
    txHash?: string;
    blockNumber?: number;
    contractAddress: string;
  };
}

export interface VerificationLogEntry {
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
  createdAt: string;
}
