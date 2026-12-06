// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title CertificateRegistry
 * @notice Decentralized registry for university-issued academic certificates.
 *         Only owner-authorized university addresses may issue certificates.
 *         Any verifier can validate authenticity by Certificate ID or SHA-256 PDF hash.
 */
contract CertificateRegistry {
    address public owner;

    struct University {
        string name;
        string code;
        string country;
        bool authorized;
        uint256 registeredAt;
        bool exists;
    }

    struct Certificate {
        string certId;
        bytes32 pdfHash;
        address issuer;
        string studentName;
        string studentRollId;
        bytes32 studentEmailHash;
        string degreeTitle;
        string department;
        string gradeOrHonors;
        string issueDate;
        uint256 anchoredAt;
        bool revoked;
        uint256 revokedAt;
        string revokeReason;
        bool exists;
    }

    struct CertificateInput {
        string certId;
        bytes32 pdfHash;
        string studentName;
        string studentRollId;
        bytes32 studentEmailHash;
        string degreeTitle;
        string department;
        string gradeOrHonors;
        string issueDate;
    }

    mapping(address => University) private universities;
    address[] private universityList;

    mapping(string => Certificate) private certificates;
    mapping(bytes32 => string) private hashToCertId;
    string[] private certIds;

    event UniversityRegistered(
        address indexed wallet,
        string name,
        string code,
        uint256 timestamp
    );
    event UniversityAuthorizationChanged(
        address indexed wallet,
        bool authorized,
        uint256 timestamp
    );
    event CertificateIssued(
        string indexed certIdIndexed,
        string certId,
        bytes32 indexed pdfHash,
        address indexed issuer,
        bytes32 studentEmailHash,
        uint256 timestamp
    );
    event CertificateRevoked(
        string indexed certIdIndexed,
        string certId,
        address indexed revoker,
        string reason,
        uint256 timestamp
    );

    modifier onlyOwner() {
        require(msg.sender == owner, "Only registry owner allowed");
        _;
    }

    modifier onlyAuthorizedUniversity() {
        require(
            universities[msg.sender].exists && universities[msg.sender].authorized,
            "Caller is not an authorized university"
        );
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    /**
     * @notice Register and authorize a university wallet address.
     */
    function registerUniversity(
        address wallet,
        string calldata name,
        string calldata code,
        string calldata country
    ) external onlyOwner {
        require(wallet != address(0), "Invalid university wallet");
        require(bytes(name).length > 0, "University name required");
        require(bytes(code).length > 0, "University code required");

        if (!universities[wallet].exists) {
            universityList.push(wallet);
            universities[wallet] = University({
                name: name,
                code: code,
                country: country,
                authorized: true,
                registeredAt: block.timestamp,
                exists: true
            });
            emit UniversityRegistered(wallet, name, code, block.timestamp);
        } else {
            universities[wallet].name = name;
            universities[wallet].code = code;
            universities[wallet].country = country;
            universities[wallet].authorized = true;
            emit UniversityAuthorizationChanged(wallet, true, block.timestamp);
        }
    }

    /**
     * @notice Authorize or suspend an existing university wallet.
     */
    function setUniversityAuthorization(
        address wallet,
        bool authorized
    ) external onlyOwner {
        require(universities[wallet].exists, "University not registered");
        universities[wallet].authorized = authorized;
        emit UniversityAuthorizationChanged(wallet, authorized, block.timestamp);
    }

    /**
     * @notice Anchor a new academic certificate and its exact PDF SHA-256 hash on-chain.
     */
    function issueCertificate(
        CertificateInput calldata input
    ) external onlyAuthorizedUniversity {
        require(bytes(input.certId).length > 0, "Certificate ID required");
        require(input.pdfHash != bytes32(0), "PDF hash required");
        require(bytes(input.studentName).length > 0, "Student name required");
        require(bytes(input.degreeTitle).length > 0, "Degree title required");
        require(!certificates[input.certId].exists, "Certificate ID already exists");
        require(
            bytes(hashToCertId[input.pdfHash]).length == 0,
            "Certificate PDF hash already registered"
        );

        certificates[input.certId] = Certificate({
            certId: input.certId,
            pdfHash: input.pdfHash,
            issuer: msg.sender,
            studentName: input.studentName,
            studentRollId: input.studentRollId,
            studentEmailHash: input.studentEmailHash,
            degreeTitle: input.degreeTitle,
            department: input.department,
            gradeOrHonors: input.gradeOrHonors,
            issueDate: input.issueDate,
            anchoredAt: block.timestamp,
            revoked: false,
            revokedAt: 0,
            revokeReason: "",
            exists: true
        });

        hashToCertId[input.pdfHash] = input.certId;
        certIds.push(input.certId);

        emit CertificateIssued(
            input.certId,
            input.certId,
            input.pdfHash,
            msg.sender,
            input.studentEmailHash,
            block.timestamp
        );
    }

    /**
     * @notice Revoke a previously issued certificate. Callable by the issuing university or registry owner.
     */
    function revokeCertificate(
        string calldata certId,
        string calldata reason
    ) external {
        require(certificates[certId].exists, "Certificate does not exist");
        Certificate storage cert = certificates[certId];
        require(!cert.revoked, "Certificate already revoked");
        require(
            msg.sender == cert.issuer || msg.sender == owner,
            "Not authorized to revoke certificate"
        );

        cert.revoked = true;
        cert.revokedAt = block.timestamp;
        cert.revokeReason = reason;

        emit CertificateRevoked(certId, certId, msg.sender, reason, block.timestamp);
    }

    /**
     * @notice Verify a certificate by its human-readable Certificate ID.
     */
    function verifyById(
        string calldata certId
    )
        external
        view
        returns (
            bool found,
            Certificate memory cert,
            University memory university
        )
    {
        if (!certificates[certId].exists) {
            return (false, cert, university);
        }
        cert = certificates[certId];
        university = universities[cert.issuer];
        return (true, cert, university);
    }

    /**
     * @notice Verify a certificate by its exact SHA-256 PDF file digest.
     */
    function verifyByHash(
        bytes32 pdfHash
    )
        external
        view
        returns (
            bool found,
            Certificate memory cert,
            University memory university
        )
    {
        string memory id = hashToCertId[pdfHash];
        if (bytes(id).length == 0 || !certificates[id].exists) {
            return (false, cert, university);
        }
        cert = certificates[id];
        university = universities[cert.issuer];
        return (true, cert, university);
    }

    function getUniversity(
        address wallet
    ) external view returns (University memory) {
        return universities[wallet];
    }

    function getUniversityAddresses() external view returns (address[] memory) {
        return universityList;
    }

    function getTotalCertificates() external view returns (uint256) {
        return certIds.length;
    }

    function getCertIdAt(uint256 index) external view returns (string memory) {
        require(index < certIds.length, "Index out of bounds");
        return certIds[index];
    }
}
