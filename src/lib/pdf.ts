import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import QRCode from "qrcode";

const CERTS_DIR = path.join(process.cwd(), "data", "certificates");

export function getVerifyUrl(certId: string, baseUrl?: string): string {
  const origin =
    baseUrl || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  return `${origin.replace(/\/$/, "")}/verify?id=${encodeURIComponent(certId)}`;
}

export async function generateQrPngBuffer(
  certId: string,
  baseUrl?: string
): Promise<Buffer> {
  const payload = getVerifyUrl(certId, baseUrl);
  return QRCode.toBuffer(payload, {
    type: "png",
    width: 320,
    margin: 2,
    color: {
      dark: "#142925",
      light: "#FFFFFF",
    },
    errorCorrectionLevel: "M",
  });
}

export function sha256HexPrefixed(bytes: Uint8Array | Buffer): string {
  const hash = crypto.createHash("sha256").update(bytes).digest("hex");
  return `0x${hash}`;
}

export interface GenerateCertificatePdfInput {
  certId: string;
  universityName: string;
  universityCode: string;
  universityCountry: string;
  issuerWallet: string;
  studentName: string;
  studentRollId: string;
  degreeTitle: string;
  department: string;
  gradeOrHonors: string;
  issueDate: string;
  baseUrl?: string;
}

export async function generateCertificatePdf(
  input: GenerateCertificatePdfInput
): Promise<{
  pdfBytes: Uint8Array;
  pdfHash: string;
  pdfPath: string;
}> {
  fs.mkdirSync(CERTS_DIR, { recursive: true });

  const pdfDoc = await PDFDocument.create();
  // Fixed timestamps ensure deterministic output for identical inputs
  const fixedDate = new Date(`${input.issueDate}T00:00:00.000Z`);
  pdfDoc.setTitle(`${input.degreeTitle} - ${input.studentName}`);
  pdfDoc.setAuthor(input.universityName);
  pdfDoc.setSubject(input.certId);
  pdfDoc.setKeywords([input.certId, input.universityCode, "VeriLedger"]);
  pdfDoc.setCreator("VeriLedger Academic Registry");
  pdfDoc.setProducer("VeriLedger / pdf-lib");
  if (!Number.isNaN(fixedDate.getTime())) {
    pdfDoc.setCreationDate(fixedDate);
    pdfDoc.setModificationDate(fixedDate);
  }

  // Landscape A4
  const width = 841.89;
  const height = 595.28;
  const page = pdfDoc.addPage([width, height]);

  const serif = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const serifBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
  const serifItalic = await pdfDoc.embedFont(StandardFonts.TimesRomanItalic);
  const sans = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const sansBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const mono = await pdfDoc.embedFont(StandardFonts.Courier);

  const bone = rgb(0.976, 0.972, 0.955);
  const white = rgb(1, 1, 1);
  const slateGreen = rgb(0.078, 0.161, 0.145); // #142925
  const brass = rgb(0.604, 0.482, 0.231); // #9A7B3B
  const ink = rgb(0.11, 0.13, 0.125);
  const muted = rgb(0.36, 0.39, 0.38);
  const hairline = rgb(0.84, 0.82, 0.77);

  // Archival background
  page.drawRectangle({
    x: 0,
    y: 0,
    width,
    height,
    color: bone,
  });

  // Inner parchment sheet
  page.drawRectangle({
    x: 24,
    y: 24,
    width: width - 48,
    height: height - 48,
    color: white,
    borderColor: slateGreen,
    borderWidth: 2,
  });

  // Brass inner rule
  page.drawRectangle({
    x: 34,
    y: 34,
    width: width - 68,
    height: height - 68,
    borderColor: brass,
    borderWidth: 0.9,
  });

  // Top dark institutional band
  page.drawRectangle({
    x: 34,
    y: height - 114,
    width: width - 68,
    height: 80,
    color: slateGreen,
  });

  // Institutional Code Emblem
  page.drawRectangle({
    x: 56,
    y: height - 96,
    width: 56,
    height: 44,
    borderColor: brass,
    borderWidth: 1.5,
    color: rgb(0.105, 0.21, 0.19),
  });
  const codeWidth = sansBold.widthOfTextAtSize(input.universityCode, 15);
  page.drawText(input.universityCode, {
    x: 56 + (56 - codeWidth) / 2,
    y: height - 79,
    size: 15,
    font: sansBold,
    color: rgb(0.95, 0.92, 0.82),
  });

  page.drawText(input.universityName.toUpperCase(), {
    x: 128,
    y: height - 68,
    size: 17,
    font: sansBold,
    color: white,
  });
  page.drawText(
    `${input.universityCountry}  ·  OFFICIAL ACADEMIC CREDENTIAL LEDGER`,
    {
      x: 128,
      y: height - 90,
      size: 9.5,
      font: sans,
      color: rgb(0.79, 0.85, 0.83),
    }
  );

  // Certificate ID pill on top right of header
  const idText = input.certId;
  const idTextWidth = mono.widthOfTextAtSize(idText, 10.5);
  const pillW = Math.max(180, idTextWidth + 24);
  page.drawRectangle({
    x: width - 56 - pillW,
    y: height - 90,
    width: pillW,
    height: 32,
    color: rgb(0.11, 0.22, 0.2),
    borderColor: brass,
    borderWidth: 1,
  });
  page.drawText("CERTIFICATE ID", {
    x: width - 56 - pillW + 12,
    y: height - 69,
    size: 7,
    font: sansBold,
    color: rgb(0.84, 0.75, 0.54),
  });
  page.drawText(idText, {
    x: width - 56 - pillW + 12,
    y: height - 83,
    size: 10,
    font: mono,
    color: white,
  });

  // Main center content
  const centerX = width / 2;
  const drawCentered = (
    text: string,
    y: number,
    size: number,
    font: typeof serif,
    color = ink
  ) => {
    const tw = font.widthOfTextAtSize(text, size);
    page.drawText(text, {
      x: centerX - tw / 2,
      y,
      size,
      font,
      color,
    });
  };

  drawCentered(
    "This document certifies that",
    height - 154,
    13,
    serifItalic,
    muted
  );

  drawCentered(input.studentName, height - 196, 32, serifBold, slateGreen);

  drawCentered(
    `Student Registry ID: ${input.studentRollId}`,
    height - 222,
    10.5,
    mono,
    muted
  );

  // Divider line
  page.drawLine({
    start: { x: 180, y: height - 238 },
    end: { x: width - 180, y: height - 238 },
    thickness: 0.75,
    color: hairline,
  });

  drawCentered(
    "has satisfied all academic and examination requirements for the conferral of",
    height - 266,
    12.5,
    serifItalic,
    muted
  );

  drawCentered(input.degreeTitle, height - 302, 22, serifBold, ink);

  drawCentered(
    `${input.department}   ·   ${input.gradeOrHonors}`,
    height - 332,
    12.5,
    serif,
    slateGreen
  );

  // Lower verification & registrar strip
  page.drawLine({
    start: { x: 56, y: 176 },
    end: { x: width - 56, y: 176 },
    thickness: 0.8,
    color: hairline,
  });

  // Left: Issuance & Blockchain details
  page.drawText("DATE OF ISSUANCE", {
    x: 56,
    y: 152,
    size: 8,
    font: sansBold,
    color: muted,
  });
  page.drawText(input.issueDate, {
    x: 56,
    y: 136,
    size: 11.5,
    font: sansBold,
    color: ink,
  });

  page.drawText("ISSUER SIGNING ADDRESS (ETHEREUM)", {
    x: 56,
    y: 110,
    size: 8,
    font: sansBold,
    color: muted,
  });
  page.drawText(input.issuerWallet, {
    x: 56,
    y: 95,
    size: 9.5,
    font: mono,
    color: slateGreen,
  });

  page.drawText("INSTITUTIONAL AUTHORIZATION", {
    x: 56,
    y: 71,
    size: 8,
    font: sansBold,
    color: muted,
  });
  page.drawText(
    "Anchored via VeriLedger CertificateRegistry Smart Contract",
    {
      x: 56,
      y: 57,
      size: 9.5,
      font: sans,
      color: ink,
    }
  );

  // Center-right signature mark
  page.drawLine({
    start: { x: 420, y: 118 },
    end: { x: 610, y: 118 },
    thickness: 0.9,
    color: slateGreen,
  });
  page.drawText("Office of the Academic Registrar", {
    x: 432,
    y: 130,
    size: 13,
    font: serifItalic,
    color: slateGreen,
  });
  page.drawText(input.universityName, {
    x: 420,
    y: 102,
    size: 9,
    font: sansBold,
    color: muted,
  });

  // Right: Embedded Verification QR Code
  const qrBuffer = await generateQrPngBuffer(input.certId, input.baseUrl);
  const qrImage = await pdfDoc.embedPng(qrBuffer);
  const qrBoxSize = 104;
  const qrX = width - 56 - qrBoxSize;
  const qrY = 58;

  page.drawRectangle({
    x: qrX - 6,
    y: qrY - 6,
    width: qrBoxSize + 12,
    height: qrBoxSize + 12,
    color: white,
    borderColor: slateGreen,
    borderWidth: 1,
  });
  page.drawImage(qrImage, {
    x: qrX,
    y: qrY,
    width: qrBoxSize,
    height: qrBoxSize,
  });
  page.drawText("SCAN TO VERIFY", {
    x: qrX + 12,
    y: qrY - 17,
    size: 7.5,
    font: sansBold,
    color: slateGreen,
  });

  const pdfBytes = await pdfDoc.save({ useObjectStreams: false });
  const pdfHash = sha256HexPrefixed(pdfBytes);
  const pdfPath = path.join(CERTS_DIR, `${input.certId}.pdf`);
  fs.writeFileSync(pdfPath, pdfBytes);

  return { pdfBytes, pdfHash, pdfPath };
}

/**
 * Inspect an uploaded PDF for any claimed Certificate ID so that if its
 * SHA-256 does not match the on-chain hash, the verifier can explicitly report
 * TAMPERED rather than simply NOT_FOUND.
 */
export async function extractClaimedCertIdFromPdf(
  bytes: Uint8Array,
  filename?: string
): Promise<string | null> {
  const idPattern = /CERT-\d{4}-[A-Z0-9]+-[A-Z0-9]+/i;

  try {
    const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
    const subject = doc.getSubject();
    if (subject) {
      const m = subject.match(idPattern);
      if (m) return m[0].toUpperCase();
    }
    const keywords = doc.getKeywords();
    if (keywords) {
      const m = keywords.match(idPattern);
      if (m) return m[0].toUpperCase();
    }
  } catch {
    // Fall through to raw scan / filename scan
  }

  const rawText = Buffer.from(bytes).toString("latin1");
  const rawMatch = rawText.match(idPattern);
  if (rawMatch) return rawMatch[0].toUpperCase();

  if (filename) {
    const fileMatch = filename.match(idPattern);
    if (fileMatch) return fileMatch[0].toUpperCase();
  }

  return null;
}

/**
 * Create a visibly marked tampered PDF copy from an existing certificate PDF
 * so reviewers can test PDF SHA-256 tamper detection in seconds.
 */
export async function createTamperedDemoPdf(
  originalBytes: Uint8Array,
  certId: string
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(originalBytes);
  const page = doc.getPages()[0];
  const font = await doc.embedFont(StandardFonts.HelveticaBold);

  page.drawRectangle({
    x: 420,
    y: 252,
    width: 245,
    height: 28,
    color: rgb(0.99, 0.93, 0.93),
    borderColor: rgb(0.75, 0.14, 0.14),
    borderWidth: 1.2,
  });
  page.drawText("TAMPERED DEMO TEST: ALTERED GRADE", {
    x: 432,
    y: 262,
    size: 9.5,
    font,
    color: rgb(0.75, 0.14, 0.14),
  });
  doc.setSubject(certId);
  return doc.save({ useObjectStreams: false });
}
