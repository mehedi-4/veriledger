import fs from "node:fs";
import path from "node:path";
import { ethers } from "ethers";
import {
  getAuthorizedUniversities,
  getCertificateById,
  getUserById,
  insertCertificate,
  listAllCertificateRows,
  updateCertificateChainMeta,
} from "./db";
import { generateCertificatePdf } from "./pdf";
import { DEMO_CERTIFICATES, seedDemoUsersIfNeeded } from "./seed";
import { getHardhatWallet } from "./wallets";
import type {
  CertificateRecord,
  VerificationMethod,
  VerificationResult,
} from "./types";

const RPC_URL = process.env.RPC_URL || "http://127.0.0.1:8545";
const BLOCKCHAIN_DIR = path.join(process.cwd(), ".blockchain");
const DEPLOYMENT_PATH = path.join(BLOCKCHAIN_DIR, "deployment.json");
const ARTIFACT_PATH = path.join(
  process.cwd(),
  "artifacts",
  "contracts",
  "CertificateRegistry.sol",
  "CertificateRegistry.json"
);

interface DeploymentFile {
  contractAddress: string;
  chainId: number;
  deployedAt: string;
  synced: boolean;
}

interface ContractArtifact {
  abi: ethers.InterfaceAbi;
  bytecode: string;
}

declare global {
  var __chainReadyPromise: Promise<DeploymentFile> | undefined;
  var __txQueue: Promise<unknown> | undefined;
}

function withTxQueue<T>(fn: () => Promise<T>): Promise<T> {
  const prev = globalThis.__txQueue ?? Promise.resolve();
  const next = prev.then(fn, fn);
  globalThis.__txQueue = next.catch(() => {});
  return next;
}

function readArtifact(): ContractArtifact {
  if (!fs.existsSync(ARTIFACT_PATH)) {
    throw new Error(
      "Compiled contract artifact not found. Run 'npm run compile' first."
    );
  }
  return JSON.parse(fs.readFileSync(ARTIFACT_PATH, "utf8")) as ContractArtifact;
}

function getProvider(): ethers.JsonRpcProvider {
  return new ethers.JsonRpcProvider(RPC_URL, 31337, {
    staticNetwork: true,
    cacheTimeout: -1,
  });
}

async function nextNonce(
  provider: ethers.JsonRpcProvider,
  address: string
): Promise<number> {
  return provider.getTransactionCount(address, "pending");
}

function readDeployment(): DeploymentFile | null {
  if (!fs.existsSync(DEPLOYMENT_PATH)) return null;
  try {
    return JSON.parse(
      fs.readFileSync(DEPLOYMENT_PATH, "utf8")
    ) as DeploymentFile;
  } catch {
    return null;
  }
}

function saveDeployment(data: DeploymentFile) {
  fs.mkdirSync(BLOCKCHAIN_DIR, { recursive: true });
  fs.writeFileSync(DEPLOYMENT_PATH, JSON.stringify(data, null, 2), "utf8");
}

async function deployAndSync(): Promise<DeploymentFile> {
  seedDemoUsersIfNeeded();

  const provider = getProvider();
  try {
    await provider.getBlockNumber();
  } catch {
    throw new Error(
      `Local Ethereum Hardhat node is not reachable at ${RPC_URL}. Start the demo with "npm run demo" (or run "npm run chain" in another terminal).`
    );
  }

  const existing = readDeployment();
  if (existing?.contractAddress && existing.synced) {
    const code = await provider.getCode(existing.contractAddress);
    if (code && code !== "0x") {
      return existing;
    }
  }

  const artifact = readArtifact();
  const adminWallet = getHardhatWallet(0).connect(provider);
  const factory = new ethers.ContractFactory(
    artifact.abi,
    artifact.bytecode,
    adminWallet
  );
  const contract = await factory.deploy({
    nonce: await nextNonce(provider, adminWallet.address),
  });
  await contract.waitForDeployment();
  const contractAddress = await contract.getAddress();

  const adminContract = new ethers.Contract(
    contractAddress,
    artifact.abi,
    adminWallet
  );

  // Register every authorized university on the fresh contract
  const universities = getAuthorizedUniversities();
  for (const uni of universities) {
    if (uni.wallet_address) {
      const tx = await adminContract.registerUniversity(
        uni.wallet_address,
        uni.organization,
        uni.university_code || "UNI",
        uni.university_country || "International",
        { nonce: await nextNonce(provider, adminWallet.address) }
      );
      await tx.wait();
    }
  }

  // Re-anchor existing SQLite certificates (e.g. after Hardhat node restart)
  // or seed initial demo certificates on first run
  const existingCerts = listAllCertificateRows();

  if (existingCerts.length > 0) {
    for (const cert of existingCerts) {
      const uni = getUserById(cert.issuer_user_id);
      const walletIdx = uni?.wallet_index ?? 1;
      const signer = getHardhatWallet(walletIdx).connect(provider);
      const uniContract = new ethers.Contract(
        contractAddress,
        artifact.abi,
        signer
      );

      // Ensure PDF exists on disk with matching hash
      let pdfHash = cert.pdf_hash;
      if (!fs.existsSync(cert.pdf_path)) {
        const regenerated = await generateCertificatePdf({
          certId: cert.cert_id,
          universityName: cert.university_name,
          universityCode: cert.university_code,
          universityCountry: uni?.university_country || "International",
          issuerWallet: signer.address,
          studentName: cert.student_name,
          studentRollId: cert.student_roll_id,
          degreeTitle: cert.degree_title,
          department: cert.department,
          gradeOrHonors: cert.grade_or_honors,
          issueDate: cert.issue_date,
        });
        pdfHash = regenerated.pdfHash;
      }

      const emailHash = ethers.keccak256(
        ethers.toUtf8Bytes(cert.student_email.trim().toLowerCase())
      );

      const tx = await uniContract.issueCertificate(
        {
          certId: cert.cert_id,
          pdfHash,
          studentName: cert.student_name,
          studentRollId: cert.student_roll_id,
          studentEmailHash: emailHash,
          degreeTitle: cert.degree_title,
          department: cert.department,
          gradeOrHonors: cert.grade_or_honors,
          issueDate: cert.issue_date,
        },
        { nonce: await nextNonce(provider, signer.address) }
      );
      const receipt = await tx.wait();

      let revokedTxHash = cert.revoked_tx_hash;
      if (cert.revoked === 1) {
        const revTx = await uniContract.revokeCertificate(
          cert.cert_id,
          cert.revoke_reason || "Revoked by issuing institution",
          { nonce: await nextNonce(provider, signer.address) }
        );
        const revReceipt = await revTx.wait();
        revokedTxHash = revReceipt?.hash || revokedTxHash;
      }

      updateCertificateChainMeta(
        cert.cert_id,
        receipt.hash,
        receipt.blockNumber,
        contractAddress,
        revokedTxHash
      );
    }
  } else {
    for (const spec of DEMO_CERTIFICATES) {
      const uni = getUserById(spec.issuerUserId);
      if (!uni || uni.wallet_index === null) continue;

      const signer = getHardhatWallet(uni.wallet_index).connect(provider);
      const uniContract = new ethers.Contract(
        contractAddress,
        artifact.abi,
        signer
      );

      const { pdfHash, pdfPath } = await generateCertificatePdf({
        certId: spec.certId,
        universityName: uni.organization,
        universityCode: uni.university_code || "UNI",
        universityCountry: uni.university_country || "International",
        issuerWallet: signer.address,
        studentName: spec.studentName,
        studentRollId: spec.studentRollId,
        degreeTitle: spec.degreeTitle,
        department: spec.department,
        gradeOrHonors: spec.gradeOrHonors,
        issueDate: spec.issueDate,
      });

      const emailHash = ethers.keccak256(
        ethers.toUtf8Bytes(spec.studentEmail.trim().toLowerCase())
      );

      const tx = await uniContract.issueCertificate(
        {
          certId: spec.certId,
          pdfHash,
          studentName: spec.studentName,
          studentRollId: spec.studentRollId,
          studentEmailHash: emailHash,
          degreeTitle: spec.degreeTitle,
          department: spec.department,
          gradeOrHonors: spec.gradeOrHonors,
          issueDate: spec.issueDate,
        },
        { nonce: await nextNonce(provider, signer.address) }
      );
      const receipt = await tx.wait();

      let revoked = false;
      let revokedTxHash = "";
      if (spec.revokeReason) {
        const revTx = await uniContract.revokeCertificate(
          spec.certId,
          spec.revokeReason,
          { nonce: await nextNonce(provider, signer.address) }
        );
        const revReceipt = await revTx.wait();
        revoked = true;
        revokedTxHash = revReceipt?.hash || "";
      }

      insertCertificate({
        certId: spec.certId,
        pdfHash,
        issuerUserId: uni.id,
        issuerWallet: signer.address,
        universityName: uni.organization,
        universityCode: uni.university_code || "UNI",
        studentName: spec.studentName,
        studentEmail: spec.studentEmail,
        studentRollId: spec.studentRollId,
        degreeTitle: spec.degreeTitle,
        department: spec.department,
        gradeOrHonors: spec.gradeOrHonors,
        issueDate: spec.issueDate,
        txHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        contractAddress,
        pdfPath,
        revoked,
        revokeReason: spec.revokeReason ?? "",
        revokedTxHash,
      });
    }
  }

  const deployment: DeploymentFile = {
    contractAddress,
    chainId: 31337,
    deployedAt: new Date().toISOString(),
    synced: true,
  };
  saveDeployment(deployment);

  return deployment;
}

export async function ensureChainReady(): Promise<DeploymentFile> {
  if (!globalThis.__chainReadyPromise) {
    globalThis.__chainReadyPromise = deployAndSync().catch((err) => {
      globalThis.__chainReadyPromise = undefined;
      throw err;
    });
  }
  const deployment = await globalThis.__chainReadyPromise;
  // Quick sanity check in case hardhat node restarted while Next.js kept running
  const provider = getProvider();
  try {
    const code = await provider.getCode(deployment.contractAddress);
    if (!code || code === "0x") {
      globalThis.__chainReadyPromise = undefined;
      return ensureChainReady();
    }
  } catch {
    globalThis.__chainReadyPromise = undefined;
    throw new Error(
      `Local Ethereum Hardhat node is not reachable at ${RPC_URL}. Start the demo with "npm run demo".`
    );
  }
  return deployment;
}

function getReadContract(contractAddress: string): ethers.Contract {
  const artifact = readArtifact();
  return new ethers.Contract(contractAddress, artifact.abi, getProvider());
}

function getSignerContract(
  contractAddress: string,
  walletIndex: number
): { contract: ethers.Contract; signerAddress: string; provider: ethers.JsonRpcProvider } {
  const artifact = readArtifact();
  const provider = getProvider();
  const signer = getHardhatWallet(walletIndex).connect(provider);
  return {
    contract: new ethers.Contract(contractAddress, artifact.abi, signer),
    signerAddress: signer.address,
    provider,
  };
}

export async function issueCertificateOnChain(params: {
  walletIndex: number;
  certId: string;
  pdfHash: string;
  studentName: string;
  studentEmail: string;
  studentRollId: string;
  degreeTitle: string;
  department: string;
  gradeOrHonors: string;
  issueDate: string;
}): Promise<{ txHash: string; blockNumber: number; contractAddress: string }> {
  const { contractAddress } = await ensureChainReady();
  return withTxQueue(async () => {
    const { contract, signerAddress, provider } = getSignerContract(
      contractAddress,
      params.walletIndex
    );

    const emailHash = ethers.keccak256(
      ethers.toUtf8Bytes(params.studentEmail.trim().toLowerCase())
    );

    const tx = await contract.issueCertificate(
      {
        certId: params.certId,
        pdfHash: params.pdfHash,
        studentName: params.studentName,
        studentRollId: params.studentRollId,
        studentEmailHash: emailHash,
        degreeTitle: params.degreeTitle,
        department: params.department,
        gradeOrHonors: params.gradeOrHonors,
        issueDate: params.issueDate,
      },
      { nonce: await nextNonce(provider, signerAddress) }
    );
    const receipt = await tx.wait();

    return {
      txHash: receipt.hash,
      blockNumber: receipt.blockNumber,
      contractAddress,
    };
  });
}

export async function revokeCertificateOnChain(params: {
  walletIndex: number;
  certId: string;
  reason: string;
}): Promise<{ txHash: string; blockNumber: number }> {
  const { contractAddress } = await ensureChainReady();
  return withTxQueue(async () => {
    const { contract, signerAddress, provider } = getSignerContract(
      contractAddress,
      params.walletIndex
    );
    const tx = await contract.revokeCertificate(params.certId, params.reason, {
      nonce: await nextNonce(provider, signerAddress),
    });
    const receipt = await tx.wait();
    return { txHash: receipt.hash, blockNumber: receipt.blockNumber };
  });
}

export async function registerUniversityOnChain(params: {
  walletAddress: string;
  name: string;
  code: string;
  country: string;
}): Promise<{ txHash: string; blockNumber: number }> {
  const { contractAddress } = await ensureChainReady();
  return withTxQueue(async () => {
    const { contract, signerAddress, provider } = getSignerContract(
      contractAddress,
      0
    );
    const tx = await contract.registerUniversity(
      params.walletAddress,
      params.name,
      params.code,
      params.country,
      { nonce: await nextNonce(provider, signerAddress) }
    );
    const receipt = await tx.wait();
    return { txHash: receipt.hash, blockNumber: receipt.blockNumber };
  });
}

export async function setUniversityAuthOnChain(params: {
  walletAddress: string;
  authorized: boolean;
}): Promise<{ txHash: string; blockNumber: number }> {
  const { contractAddress } = await ensureChainReady();
  return withTxQueue(async () => {
    const { contract, signerAddress, provider } = getSignerContract(
      contractAddress,
      0
    );
    const tx = await contract.setUniversityAuthorization(
      params.walletAddress,
      params.authorized,
      { nonce: await nextNonce(provider, signerAddress) }
    );
    const receipt = await tx.wait();
    return { txHash: receipt.hash, blockNumber: receipt.blockNumber };
  });
}

interface RawOnChainCert {
  certId: string;
  pdfHash: string;
  issuer: string;
  studentName: string;
  studentRollId: string;
  degreeTitle: string;
  department: string;
  gradeOrHonors: string;
  issueDate: string;
  anchoredAt: bigint;
  revoked: boolean;
  revokedAt: bigint;
  revokeReason: string;
}

interface RawOnChainUni {
  name: string;
  code: string;
  country: string;
  authorized: boolean;
}

function mapOnChainResult(
  cert: RawOnChainCert,
  uni: RawOnChainUni,
  contractAddress: string,
  method: VerificationMethod,
  queriedInput: string,
  hashMatched: boolean | null,
  uploadedPdfHash?: string
): VerificationResult {
  const localMeta = getCertificateById(cert.certId);
  const isRevoked = Boolean(cert.revoked);
  const isIssuerAuthorized = Boolean(uni.authorized);

  const status = isRevoked ? "REVOKED" : "VALID";
  const message = isRevoked
    ? `Certificate ${cert.certId} is anchored on-chain, but was revoked by ${uni.name}.`
    : method === "PDF_UPLOAD"
      ? `Uploaded PDF matches the immutable on-chain SHA-256 digest issued by ${uni.name}.`
      : `Certificate ${cert.certId} is authentic, active, and anchored on Ethereum by ${uni.name}.`;

  return {
    status,
    method,
    verifiedAt: new Date().toISOString(),
    message,
    checks: {
      hashMatched,
      issuerAuthorized: isIssuerAuthorized,
      notRevoked: !isRevoked,
      onChainRecordFound: true,
    },
    uploadedPdfHash,
    expectedPdfHash: cert.pdfHash,
    queriedInput,
    certificate: {
      certId: cert.certId,
      pdfHash: cert.pdfHash,
      issuerWallet: cert.issuer,
      universityName: uni.name,
      universityCode: uni.code,
      universityCountry: uni.country,
      universityAuthorized: isIssuerAuthorized,
      studentName: cert.studentName,
      studentRollId: cert.studentRollId,
      degreeTitle: cert.degreeTitle,
      department: cert.department,
      gradeOrHonors: cert.gradeOrHonors,
      issueDate: cert.issueDate,
      anchoredAt: Number(cert.anchoredAt),
      revoked: isRevoked,
      revokedAt: Number(cert.revokedAt),
      revokeReason: cert.revokeReason,
      txHash: localMeta?.txHash,
      blockNumber: localMeta?.blockNumber,
      contractAddress,
    },
  };
}

export async function verifyByCertificateId(
  rawId: string,
  method: VerificationMethod = "ID"
): Promise<VerificationResult> {
  const certId = rawId.trim().toUpperCase();
  const { contractAddress } = await ensureChainReady();
  const contract = getReadContract(contractAddress);

  const [found, cert, uni] = (await contract.verifyById(certId)) as [
    boolean,
    RawOnChainCert,
    RawOnChainUni,
  ];

  if (!found) {
    return {
      status: "NOT_FOUND",
      method,
      verifiedAt: new Date().toISOString(),
      message: `No certificate with ID "${certId}" was found on the CertificateRegistry smart contract.`,
      checks: {
        hashMatched: null,
        issuerAuthorized: false,
        notRevoked: false,
        onChainRecordFound: false,
      },
      queriedInput: certId,
    };
  }

  return mapOnChainResult(cert, uni, contractAddress, method, certId, null);
}

export async function verifyByPdfUpload(params: {
  uploadedPdfHash: string;
  claimedCertId: string | null;
  filename: string;
}): Promise<VerificationResult> {
  const { contractAddress } = await ensureChainReady();
  const contract = getReadContract(contractAddress);

  const [foundByHash, certByHash, uniByHash] = (await contract.verifyByHash(
    params.uploadedPdfHash
  )) as [boolean, RawOnChainCert, RawOnChainUni];

  if (foundByHash) {
    return mapOnChainResult(
      certByHash,
      uniByHash,
      contractAddress,
      "PDF_UPLOAD",
      params.filename,
      true,
      params.uploadedPdfHash
    );
  }

  // If the exact PDF hash didn't match, check whether this PDF claims a real Certificate ID
  if (params.claimedCertId) {
    const [foundClaimed, claimedCert, claimedUni] = (await contract.verifyById(
      params.claimedCertId
    )) as [boolean, RawOnChainCert, RawOnChainUni];

    if (foundClaimed) {
      const localMeta = getCertificateById(claimedCert.certId);
      return {
        status: "TAMPERED",
        method: "PDF_UPLOAD",
        verifiedAt: new Date().toISOString(),
        message: `Tampering detected: this PDF claims Certificate ID ${claimedCert.certId}, but its SHA-256 digest does not match the immutable hash registered by ${claimedUni.name}.`,
        checks: {
          hashMatched: false,
          issuerAuthorized: Boolean(claimedUni.authorized),
          notRevoked: !claimedCert.revoked,
          onChainRecordFound: true,
        },
        uploadedPdfHash: params.uploadedPdfHash,
        expectedPdfHash: claimedCert.pdfHash,
        queriedInput: params.filename,
        certificate: {
          certId: claimedCert.certId,
          pdfHash: claimedCert.pdfHash,
          issuerWallet: claimedCert.issuer,
          universityName: claimedUni.name,
          universityCode: claimedUni.code,
          universityCountry: claimedUni.country,
          universityAuthorized: Boolean(claimedUni.authorized),
          studentName: claimedCert.studentName,
          studentRollId: claimedCert.studentRollId,
          degreeTitle: claimedCert.degreeTitle,
          department: claimedCert.department,
          gradeOrHonors: claimedCert.gradeOrHonors,
          issueDate: claimedCert.issueDate,
          anchoredAt: Number(claimedCert.anchoredAt),
          revoked: Boolean(claimedCert.revoked),
          revokedAt: Number(claimedCert.revokedAt),
          revokeReason: claimedCert.revokeReason,
          txHash: localMeta?.txHash,
          blockNumber: localMeta?.blockNumber,
          contractAddress,
        },
      };
    }
  }

  return {
    status: "NOT_FOUND",
    method: "PDF_UPLOAD",
    verifiedAt: new Date().toISOString(),
    message: `Uploaded PDF hash (${params.uploadedPdfHash.slice(0, 18)}...) is not registered on the CertificateRegistry smart contract.`,
    checks: {
      hashMatched: false,
      issuerAuthorized: false,
      notRevoked: false,
      onChainRecordFound: false,
    },
    uploadedPdfHash: params.uploadedPdfHash,
    queriedInput: params.filename,
  };
}

export async function getBlockchainOverview() {
  const { contractAddress } = await ensureChainReady();
  const provider = getProvider();
  const contract = getReadContract(contractAddress);
  const [blockNumber, totalCertificates, universityAddresses] =
    await Promise.all([
      provider.getBlockNumber(),
      contract.getTotalCertificates() as Promise<bigint>,
      contract.getUniversityAddresses() as Promise<string[]>,
    ]);

  return {
    rpcUrl: RPC_URL,
    chainId: 31337,
    networkName: "Hardhat Local EVM",
    contractAddress,
    blockNumber,
    totalCertificatesOnChain: Number(totalCertificates),
    registeredUniversityWallets: universityAddresses.length,
  };
}

/**
 * List certificates directly from CertificateRegistry.sol so even if a row
 * is deleted from off-chain SQLite, universities and governance admins still
 * see every on-chain issued certificate and can revoke it.
 */
export async function listOnChainCertificates(
  filterIssuerWallet?: string
): Promise<CertificateRecord[]> {
  const { contractAddress } = await ensureChainReady();
  const contract = getReadContract(contractAddress);
  const total = Number(await contract.getTotalCertificates());
  const normalizedFilter = filterIssuerWallet?.toLowerCase();

  const records: CertificateRecord[] = [];
  for (let i = total - 1; i >= 0; i--) {
    const id = (await contract.getCertIdAt(i)) as string;
    const [found, cert, uni] = (await contract.verifyById(id)) as [
      boolean,
      RawOnChainCert,
      RawOnChainUni,
    ];
    if (!found) continue;
    if (normalizedFilter && cert.issuer.toLowerCase() !== normalizedFilter) {
      continue;
    }

    const localMeta = getCertificateById(cert.certId);
    records.push({
      certId: cert.certId,
      pdfHash: cert.pdfHash,
      issuerUserId: localMeta?.issuerUserId || "",
      issuerWallet: cert.issuer,
      universityName: uni.name,
      universityCode: uni.code,
      studentName: cert.studentName,
      studentEmail: localMeta?.studentEmail || "(off-chain DB row removed)",
      studentRollId: cert.studentRollId,
      degreeTitle: cert.degreeTitle,
      department: cert.department,
      gradeOrHonors: cert.gradeOrHonors,
      issueDate: cert.issueDate,
      txHash: localMeta?.txHash || "",
      blockNumber: localMeta?.blockNumber || 0,
      contractAddress,
      revoked: Boolean(cert.revoked),
      revokeReason: cert.revokeReason,
      revokedTxHash: localMeta?.revokedTxHash || "",
      createdAt:
        localMeta?.createdAt ||
        new Date(Number(cert.anchoredAt) * 1000).toISOString(),
      recoveredFromChain: !localMeta,
    });
  }

  return records;
}
