import bcrypt from "bcryptjs";
import { getUserByEmail, insertUser } from "./db";
import { getHardhatAddress } from "./wallets";

export const DEMO_PASSWORD = "Demo1234!";

export interface DemoAccountInfo {
  id: string;
  name: string;
  email: string;
  password: string;
  role: "ADMIN" | "UNIVERSITY" | "STUDENT" | "VERIFIER";
  organization: string;
  verifierType: "EMPLOYER" | "HIGHER_EDUCATION" | null;
  universityCode: string | null;
  universityCountry: string | null;
  walletIndex: number | null;
  label: string;
  description: string;
}

export const DEMO_ACCOUNTS: DemoAccountInfo[] = [
  {
    id: "usr-uni-ait",
    name: "Dr. Helena Vance (Registrar)",
    email: "registrar@aurelia.edu",
    password: DEMO_PASSWORD,
    role: "UNIVERSITY",
    organization: "Aurelia Institute of Technology",
    verifierType: null,
    universityCode: "AIT",
    universityCountry: "Switzerland",
    walletIndex: 1,
    label: "University Issuer · AIT",
    description: "Publish & revoke certificates as Aurelia Institute of Technology",
  },
  {
    id: "usr-uni-cnu",
    name: "Prof. Arthur Pendelton (Registrar)",
    email: "registrar@crestwood.edu",
    password: DEMO_PASSWORD,
    role: "UNIVERSITY",
    organization: "Crestwood National University",
    verifierType: null,
    universityCode: "CNU",
    universityCountry: "United Kingdom",
    walletIndex: 2,
    label: "University Issuer · CNU",
    description: "Publish & revoke certificates as Crestwood National University",
  },
  {
    id: "usr-stu-nadia",
    name: "Nadia Rahman",
    email: "nadia.rahman@student.aurelia.edu",
    password: DEMO_PASSWORD,
    role: "STUDENT",
    organization: "Aurelia Institute of Technology",
    verifierType: null,
    universityCode: null,
    universityCountry: null,
    walletIndex: null,
    label: "Student · Nadia Rahman",
    description: "View issued credentials & download official QR-embedded PDFs",
  },
  {
    id: "usr-stu-daniel",
    name: "Daniel Okafor",
    email: "daniel.okafor@student.crestwood.edu",
    password: DEMO_PASSWORD,
    role: "STUDENT",
    organization: "Crestwood National University",
    verifierType: null,
    universityCode: null,
    universityCountry: null,
    walletIndex: null,
    label: "Student · Daniel Okafor",
    description: "View M.Sc. credential & download official certificate PDF",
  },
  {
    id: "usr-ver-employer",
    name: "Marcus Lindqvist (Lead Recruiter)",
    email: "talent@meridiansystems.io",
    password: DEMO_PASSWORD,
    role: "VERIFIER",
    organization: "Meridian Systems GmbH",
    verifierType: "EMPLOYER",
    universityCode: null,
    universityCountry: null,
    walletIndex: null,
    label: "Employer Verifier · Meridian Systems",
    description: "Verify applicant certificates by ID, QR code, or PDF upload",
  },
  {
    id: "usr-ver-highered",
    name: "Dr. Mei-Ling Zhou (Graduate Admissions)",
    email: "admissions@nordictech.edu",
    password: DEMO_PASSWORD,
    role: "VERIFIER",
    organization: "Nordic Tech Graduate School",
    verifierType: "HIGHER_EDUCATION",
    universityCode: null,
    universityCountry: null,
    walletIndex: null,
    label: "Higher-Ed Verifier · Nordic Tech",
    description: "Verify applicant degree certificates for graduate admission",
  },
  {
    id: "usr-admin-root",
    name: "Registry Governance Authority",
    email: "admin@veriledger.local",
    password: DEMO_PASSWORD,
    role: "ADMIN",
    organization: "VeriLedger Consortium",
    verifierType: null,
    universityCode: null,
    universityCountry: null,
    walletIndex: 0,
    label: "Network Admin · Governance",
    description: "Authorize universities on the Solidity smart contract",
  },
];

export interface SeedCertificateSpec {
  certId: string;
  issuerUserId: string;
  studentName: string;
  studentEmail: string;
  studentRollId: string;
  degreeTitle: string;
  department: string;
  gradeOrHonors: string;
  issueDate: string;
  revokeReason?: string;
}

export const DEMO_CERTIFICATES: SeedCertificateSpec[] = [
  {
    certId: "CERT-2026-AIT-0001",
    issuerUserId: "usr-uni-ait",
    studentName: "Nadia Rahman",
    studentEmail: "nadia.rahman@student.aurelia.edu",
    studentRollId: "AIT-CS-2022-041",
    degreeTitle: "B.Sc. in Computer Science & Distributed Systems",
    department: "School of Computing",
    gradeOrHonors: "Summa Cum Laude (CGPA 3.94 / 4.00)",
    issueDate: "2026-05-20",
  },
  {
    certId: "CERT-2026-CNU-0002",
    issuerUserId: "usr-uni-cnu",
    studentName: "Daniel Okafor",
    studentEmail: "daniel.okafor@student.crestwood.edu",
    studentRollId: "CNU-DE-2024-118",
    degreeTitle: "M.Sc. in Data Engineering & Applied Cryptography",
    department: "Department of Mathematical Sciences",
    gradeOrHonors: "Distinction (First Class Honours)",
    issueDate: "2026-06-12",
  },
  {
    certId: "CERT-2025-AIT-0003",
    issuerUserId: "usr-uni-ait",
    studentName: "Nadia Rahman",
    studentEmail: "nadia.rahman@student.aurelia.edu",
    studentRollId: "AIT-AI-2024-009",
    degreeTitle: "Postgraduate Certificate in Applied Machine Intelligence",
    department: "Center for Intelligent Systems",
    gradeOrHonors: "With Merit (3.72 / 4.00)",
    issueDate: "2025-11-15",
    revokeReason: "Superseded by full B.Sc. Honours credential consolidation",
  },
];

export function seedDemoUsersIfNeeded() {
  for (const acc of DEMO_ACCOUNTS) {
    const existing = getUserByEmail(acc.email);
    if (!existing) {
      const passwordHash = bcrypt.hashSync(acc.password, 10);
      insertUser({
        id: acc.id,
        name: acc.name,
        email: acc.email,
        password_hash: passwordHash,
        role: acc.role,
        organization: acc.organization,
        verifier_type: acc.verifierType,
        university_code: acc.universityCode,
        university_country: acc.universityCountry,
        wallet_address:
          acc.walletIndex !== null ? getHardhatAddress(acc.walletIndex) : null,
        wallet_index: acc.walletIndex,
        authorized: 1,
      });
    }
  }
}
