import { expect } from "chai";
import hre from "hardhat";

const { ethers } = hre;

describe("CertificateRegistry", function () {
  async function deployFixture() {
    const [owner, uni1, uni2, outsider] = await ethers.getSigners();
    const Registry = await ethers.getContractFactory("CertificateRegistry");
    const registry = await Registry.deploy();
    await registry.waitForDeployment();
    return { registry, owner, uni1, uni2, outsider };
  }

  it("allows owner to register and authorize a university", async function () {
    const { registry, uni1 } = await deployFixture();
    await registry.registerUniversity(
      uni1.address,
      "Aurelia Institute of Technology",
      "AIT",
      "Switzerland"
    );

    const uni = await registry.getUniversity(uni1.address);
    expect(uni.exists).to.equal(true);
    expect(uni.authorized).to.equal(true);
    expect(uni.name).to.equal("Aurelia Institute of Technology");
    expect(uni.code).to.equal("AIT");
  });

  it("prevents non-owner from registering a university", async function () {
    const { registry, uni1, outsider } = await deployFixture();
    await expect(
      registry
        .connect(outsider)
        .registerUniversity(uni1.address, "Fake Uni", "FAKE", "Nowhere")
    ).to.be.revertedWith("Only registry owner allowed");
  });

  it("allows authorized university to issue and anyone to verify by ID or PDF hash", async function () {
    const { registry, uni1 } = await deployFixture();
    await registry.registerUniversity(
      uni1.address,
      "Aurelia Institute of Technology",
      "AIT",
      "Switzerland"
    );

    const pdfHash = ethers.sha256(ethers.toUtf8Bytes("sample-pdf-bytes-v1"));
    const emailHash = ethers.keccak256(ethers.toUtf8Bytes("nadia@student.edu"));

    await registry.connect(uni1).issueCertificate({
      certId: "CERT-2026-AIT-0001",
      pdfHash,
      studentName: "Nadia Rahman",
      studentRollId: "AIT-CS-2022-041",
      studentEmailHash: emailHash,
      degreeTitle: "B.Sc. in Computer Science & Distributed Systems",
      department: "School of Computing",
      gradeOrHonors: "Summa Cum Laude (3.94 / 4.00)",
      issueDate: "2026-05-20",
    });

    const [foundById, certById, uniById] = await registry.verifyById(
      "CERT-2026-AIT-0001"
    );
    expect(foundById).to.equal(true);
    expect(certById.studentName).to.equal("Nadia Rahman");
    expect(certById.pdfHash).to.equal(pdfHash);
    expect(certById.revoked).to.equal(false);
    expect(uniById.name).to.equal("Aurelia Institute of Technology");

    const [foundByHash, certByHash] = await registry.verifyByHash(pdfHash);
    expect(foundByHash).to.equal(true);
    expect(certByHash.certId).to.equal("CERT-2026-AIT-0001");

    const tamperedHash = ethers.sha256(
      ethers.toUtf8Bytes("sample-pdf-bytes-v1-tampered")
    );
    const [foundTampered] = await registry.verifyByHash(tamperedHash);
    expect(foundTampered).to.equal(false);
  });

  it("prevents unauthorized or suspended universities from issuing certificates", async function () {
    const { registry, uni1, outsider } = await deployFixture();
    const pdfHash = ethers.sha256(ethers.toUtf8Bytes("unauth-pdf"));
    const emailHash = ethers.keccak256(ethers.toUtf8Bytes("a@b.edu"));

    await expect(
      registry.connect(outsider).issueCertificate({
        certId: "CERT-FAKE-0001",
        pdfHash,
        studentName: "Mallory",
        studentRollId: "000",
        studentEmailHash: emailHash,
        degreeTitle: "PhD",
        department: "Fake",
        gradeOrHonors: "4.0",
        issueDate: "2026-01-01",
      })
    ).to.be.revertedWith("Caller is not an authorized university");

    await registry.registerUniversity(uni1.address, "Uni 1", "U1", "US");
    await registry.setUniversityAuthorization(uni1.address, false);

    await expect(
      registry.connect(uni1).issueCertificate({
        certId: "CERT-SUSPENDED-0001",
        pdfHash,
        studentName: "Alice",
        studentRollId: "001",
        studentEmailHash: emailHash,
        degreeTitle: "BSc",
        department: "CS",
        gradeOrHonors: "3.8",
        issueDate: "2026-01-01",
      })
    ).to.be.revertedWith("Caller is not an authorized university");
  });

  it("prevents duplicate certificate IDs and duplicate PDF hashes", async function () {
    const { registry, uni1 } = await deployFixture();
    await registry.registerUniversity(uni1.address, "Uni 1", "U1", "US");
    const pdfHash = ethers.sha256(ethers.toUtf8Bytes("dup-pdf"));
    const pdfHash2 = ethers.sha256(ethers.toUtf8Bytes("dup-pdf-2"));
    const emailHash = ethers.keccak256(ethers.toUtf8Bytes("a@b.edu"));

    await registry.connect(uni1).issueCertificate({
      certId: "CERT-1",
      pdfHash,
      studentName: "Alice",
      studentRollId: "001",
      studentEmailHash: emailHash,
      degreeTitle: "BSc",
      department: "CS",
      gradeOrHonors: "3.8",
      issueDate: "2026-01-01",
    });

    await expect(
      registry.connect(uni1).issueCertificate({
        certId: "CERT-1",
        pdfHash: pdfHash2,
        studentName: "Alice",
        studentRollId: "001",
        studentEmailHash: emailHash,
        degreeTitle: "BSc",
        department: "CS",
        gradeOrHonors: "3.8",
        issueDate: "2026-01-01",
      })
    ).to.be.revertedWith("Certificate ID already exists");

    await expect(
      registry.connect(uni1).issueCertificate({
        certId: "CERT-2",
        pdfHash,
        studentName: "Alice",
        studentRollId: "001",
        studentEmailHash: emailHash,
        degreeTitle: "BSc",
        department: "CS",
        gradeOrHonors: "3.8",
        issueDate: "2026-01-01",
      })
    ).to.be.revertedWith("Certificate PDF hash already registered");
  });

  it("allows issuing university or owner to revoke and rejects unrelated revokers", async function () {
    const { registry, uni1, uni2 } = await deployFixture();
    await registry.registerUniversity(uni1.address, "Uni 1", "U1", "US");
    await registry.registerUniversity(uni2.address, "Uni 2", "U2", "UK");

    const pdfHash = ethers.sha256(ethers.toUtf8Bytes("revoke-pdf"));
    const emailHash = ethers.keccak256(ethers.toUtf8Bytes("a@b.edu"));

    await registry.connect(uni1).issueCertificate({
      certId: "CERT-REV-1",
      pdfHash,
      studentName: "Bob",
      studentRollId: "002",
      studentEmailHash: emailHash,
      degreeTitle: "MSc",
      department: "Math",
      gradeOrHonors: "Merit",
      issueDate: "2026-02-01",
    });

    await expect(
      registry.connect(uni2).revokeCertificate("CERT-REV-1", "Unauthorized")
    ).to.be.revertedWith("Not authorized to revoke certificate");

    await registry
      .connect(uni1)
      .revokeCertificate("CERT-REV-1", "Transcript discrepancy audit");

    const [found, cert] = await registry.verifyById("CERT-REV-1");
    expect(found).to.equal(true);
    expect(cert.revoked).to.equal(true);
    expect(cert.revokeReason).to.equal("Transcript discrepancy audit");
  });
});
