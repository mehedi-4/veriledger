# VeriLedger — Complete Presentation Study Guide (Zero-to-Hero, Simple English)

This note explains **everything** inside our project in plain English—from basic blockchain ideas ("how does mining work?", "why no real cryptocurrency?", "why localhost?") to the exact way our **Frontend, Backend, Database, Cryptography, and Blockchain** talk to one another. Keep this beside you when preparing slides or practicing for teacher/judge questions.

---

## 1. Blockchain Basics From Zero

### 1.1 Normal Database vs. Blockchain (The Core Idea)
Imagine a university uses a normal Excel sheet or SQL database on one computer:
* Anyone with the database password (an admin, a corrupt staff member, or a hacker) can quietly change `"CGPA 2.80"` to `"CGPA 3.94"`, or delete a row, and **nobody outside can prove when or if it changed**.

A **Blockchain** is like a special **notebook bound with wax seals**:
1. **Transactions** (like *"University AIT issued Certificate `CERT-2026-AIT-0001` with PDF fingerprint `0xec3e...`"*) are written onto a page called a **Block** (e.g., Block `#4`).
2. When that page is full/finalized, a unique mathematical fingerprint (**Block Hash**) is calculated from everything on that page **plus the fingerprint of the previous page (Block `#3`)**.
3. This chains every page together: `Block #0 → Block #1 → Block #2 → ... → Block #7`.
4. **Why it cannot be secretly edited:** If someone tries to alter even 1 letter in Block `#4`, Block `#4`'s fingerprint changes completely, which breaks the link inside Block `#5`, `#6`, and `#7`. Every other node on the network immediately spots the mismatch.

### 1.2 What Is Ethereum & the EVM?
* **Bitcoin** was built mostly like a shared calculator for sending digital money.
* **Ethereum** took the same tamper-proof chain idea and put a **shared programmable computer** on top of it. That computer inside every Ethereum node is called the **EVM (Ethereum Virtual Machine)**.

### 1.3 What Is a Smart Contract? (Starting From Complete Scratch)
Think of a **Smart Contract** as a **normal program (a class with data and functions) that lives INSIDE the blockchain instead of on a private web server.**

Why those two words?
* **"Contract"** = A strict set of *IF → THEN* rules agreed upon by everyone:
  * *IF* an owner-approved university sends a certificate, *THEN* store it permanently.
  * *IF* an unapproved person sends one, or tries to reuse the same ID, *THEN* reject it automatically.
  * *IF* the university revokes it later, *THEN* mark `revoked = true` forever.
* **"Smart"** = No human registrar, IT admin, or manager needs to click "approve" or enforce those rules. The EVM enforces the code automatically, identically, 24/7.

#### How is a Smart Contract different from normal Backend code?
| Feature | Normal Server Code (Node.js / Python / PHP) | Smart Contract (`CertificateRegistry.sol`) |
| :--- | :--- | :--- |
| **Where does it live?** | On 1 company/university server. | Inside the blockchain at a permanent address (`0x5FbDB2...80aa3`). |
| **Who can secretly edit it?** | Anyone with server admin access can change `if` rules anytime. | Nobody! Once deployed, its rules are locked into the blockchain. |
| **Where does it save data?** | An external SQL database (`veriledger.db`) that an admin can edit. | Directly inside its own permanent blockchain storage slots. |
| **Who verifies who called it?** | A password/cookie system your server has to trust. | Math! Every write transaction automatically carries an unforgeable cryptographic `msg.sender` address. |

**Everyday Analogy — The Glass Vending Machine:**
If you buy a snack from a shopkeeper, the shopkeeper could decide to overcharge you or pocket the cash without giving the snack. A **vending machine** has mechanical rules locked behind glass: insert `50` Taka and press `B2` → it *must* drop the snack. Our smart contract (`CertificateRegistry.sol`) is a vending machine for academic trust: *"Verify `msg.sender` is an authorized university + verify ID isn't taken → seal the certificate fingerprint onto the chain."*

#### What is actually inside OUR Smart Contract (`contracts/CertificateRegistry.sol`)?
It has just **4 simple parts** (just like a regular TypeScript/Java class):
1. **Permanent Memory Boxes (State Variables & Mappings):**
   * `owner`: the wallet address of the governance admin who runs onboarding.
   * `universities`: lookup table answering *"Is wallet `0x7099...` an authorized university?"*
   * `certificates`: lookup table storing every certificate's `certId`, `pdfHash`, `issuer`, `studentName`, `degreeTitle`, and `revoked` flag.
   * `hashToCertId`: reverse lookup table connecting an uploaded PDF's `SHA-256` fingerprint back to its `certId`.
2. **Security Guards (`modifier`):**
   * `onlyOwner`: blocks anyone except the governance admin (`owner`) from approving or suspending universities.
   * `onlyAuthorizedUniversity`: blocks anyone except an approved university wallet from calling `issueCertificate`.
3. **Functions (Buttons People Can Call):**
   * **Write buttons (seal a new block):** `registerUniversity()`, `setUniversityAuthorization()`, `issueCertificate()`, `revokeCertificate()`.
   * **Free Read buttons (`view` — zero gas, read-only):** `verifyById()`, `verifyByHash()`, `getTotalCertificates()`, `getCertIdAt()`.
4. **Broadcast Receipts (`event`):**
   * Whenever someone registers a university, issues a degree, or revokes one, the contract emits a permanent event log (`UniversityRegistered`, `CertificateIssued`, `CertificateRevoked`) sealed inside that mined block.

#### How does our code create and use it? (4-Step Lifecycle)
1. **Write:** We wrote the rules in Solidity (`contracts/CertificateRegistry.sol`).
2. **Compile:** Hardhat compiles that `.sol` file into machine instructions (**Bytecode**) + a JSON translation menu (**ABI**) inside `artifacts/`.
3. **Deploy:** On startup (`deployAndSync()` in `src/lib/blockchain.ts`), Next.js sends a deploy transaction to Hardhat (`127.0.0.1:8545`), putting the contract live at a blockchain address like `0x5FbDB2315678afecb367f032d93F642f64180aa3`.
4. **Interact:** From then on, Next.js uses **Ethers.js** to call `issueCertificate(...)` (write) or `verifyById(...)` (free read) on that contract address!

---

## 2. Clearing Up the Biggest Confusion: Localhost, Mining & "No Crypto"

Beginners almost always get stuck on these three questions—and teachers love asking them in presentations!

### 2.1 "Real blockchains use thousands of computers on the internet. Why does ours run on just my laptop (`localhost`)?"
There are three ways to run an Ethereum network:
1. **Public Mainnet:** Thousands of independent computers worldwide. Every write transaction costs real money (ETH gas fees) and takes ~12 seconds.
2. **Permissioned Consortium Network (Real Production / e.g., 50 BD Universities):** 5 to 9 trusted servers (e.g., UGC, BCC, BUET, DU, SUST, RU) running over the internet/BdREN, voting together to seal blocks.
3. **Local Single-Node Blockchain (`Hardhat Node` on `http://127.0.0.1:8545`):** One Ethereum EVM simulator running on your own machine for development and live demos.

**Is `localhost` fake?** **No.** Inside `http://127.0.0.1:8545`, Hardhat is running the **real Ethereum Virtual Machine**, executing **compiled Solidity bytecode**, verifying **real ECDSA wallet signatures**, checking **`nonce` ordering**, and sealing **real numbered blocks (`#1, #2, ... #7`)**. The only difference from Mainnet is that 1 node on your laptop validates the blocks instantly for free instead of 10,000 computers charging real money.

> **What to say in your presentation if a judge asks:**
> *"For our prototype and zero-cost live demo, we run a real Ethereum EVM node locally via Hardhat (`chainId: 31337`). Because our backend talks standard EVM JSON-RPC via Ethers.js, deploying to a real multi-node consortium like Hyperledger Besu across university servers requires changing only the RPC URL and node keys—zero changes to our Solidity smart contract logic."*

---

### 2.2 "What is Crypto Mining? How is Mining Connected to Our Project?"
When people hear "mining," they think of rooms full of GPUs solving math puzzles. Here is what actually happens inside **any** blockchain's block-creation process (whether mined or validated):

1. **Collect pending transactions:** Users send signed requests (e.g., `issueCertificate(...)`).
2. **Check the rules:** The node verifies digital signatures (`msg.sender`), nonces, and runs the Solidity smart contract code (`onlyAuthorizedUniversity`, duplicate checks, etc.).
3. **Bundle into a Block:** Valid transactions are grouped into Block `#N` along with a timestamp and the previous block's hash.
4. **Seal the Block (Consensus):** How nodes agree that Block `#N` is official depends on the network type:
   * **Proof of Work (PoW — Bitcoin / old Ethereum):** Miners race to guess billions of random numbers (`nonce` puzzles) burning huge electricity just to earn the right to seal the block and get coin rewards.
   * **Proof of Stake (PoS — Modern Public Ethereum):** Validators lock up ETH collateral and get chosen randomly to propose and vote on blocks (no heavy GPU puzzle).
   * **Consortium Voting (QBFT — Hyperledger Besu for Universities):** Known trusted university servers take turns and vote (2/3 majority) to finalize blocks in ~2 seconds. Zero puzzles, zero electricity waste.
   * **Hardhat Auto-Mining (Our Demo on `localhost`):** As soon as Next.js sends a transaction (`issueCertificate`, `revokeCertificate`, `registerUniversity`), Hardhat validates the signature, executes the EVM bytecode, and **automatically mints the next block in milliseconds** (`Block #4`, `Block #5`, etc.).

So in VeriLedger, **"mining" = Hardhat validating our transaction and sealing a new immutable block (`blockNumber` + `txHash`) on the local chain.**

---

### 2.3 "We are using Ethereum, so how is there NO Cryptocurrency involved?"
Most people mix up **Ethereum (the smart-contract platform)** with **Ether / ETH (the cryptocurrency coin used on Public Mainnet)**.

1. **What is "Gas"?**
   Because anyone can deploy code on an EVM, someone could accidentally (or maliciously) write an infinite `while(true)` loop and freeze the shared computer. So every EVM instruction counts "computational steps" called **gas**.
2. **Why Public Mainnet needs Crypto:**
   On the public internet, anyone can spam the network, so users must pay for gas using real **ETH** bought with dollars/taka.
3. **Why VeriLedger needs ZERO Real Money:**
   * **In our Local Hardhat Demo:** Hardhat gives test accounts `#0` through `#19` **10,000 fake synthetic test ETH** in RAM. That number has **0 real-world value**, cannot be traded on exchanges, and never leaves your computer.
   * **In a Real University Consortium (e.g., Bangladesh):** Using **Hyperledger Besu** (an EVM-compatible enterprise engine), you configure `--min-gas-price=0`. Every transaction still counts gas safely against infinite loops, **but multiplies by `0` currency**, so issuing costs **0 Taka** and **0 cryptocurrency**.
   * **For Students & Employers:** Students never touch wallets, employers never pay fees, and **verifying** a certificate calls Solidity `view` functions (`verifyById`, `verifyByHash`), which only read data and cost **0 gas everywhere—even on real Ethereum!**

---

## 3. Every Library & Technology Used (And Hidden Ones You Might Have Missed)

When explaining our tech stack on stage, divide it into **Web Portal**, **Blockchain & Smart Contracts**, **PDF/QR Tools**, and **Security & Off-Chain Database**.

### 3.1 Blockchain & Smart Contract Stack
| Technology / Concept | Version / Location | Plain-English Job (What It Actually Does) |
| :--- | :--- | :--- |
| **Solidity** | `0.8.24` (`contracts/CertificateRegistry.sol`) | The programming language used to write our smart contract rules, structs (`University`, `Certificate`), and permanent lookup tables (`mappings`). |
| **Hardhat** & **Toolbox** | `2.30.0` / `5.0.0` (`hardhat.config.ts`) | Our all-in-one blockchain workshop: compiles `.sol` code, runs the local EVM node on `:8545`, generates TypeScript types (`typechain-types`), and runs automated contract unit tests (`test/CertificateRegistry.test.ts`). |
| **Ethers.js** | `6.17.0` (`src/lib/blockchain.ts`, `wallets.ts`) | The JavaScript translator library between Next.js and Ethereum. It creates wallet keys, signs transactions, encodes function calls, and reads data back from Solidity. |
| **ABI + Bytecode** *(often missed!)* | `artifacts/contracts/.../CertificateRegistry.json` | Compiling Solidity creates **Bytecode** (machine code uploaded to the EVM) and an **ABI** (Application Binary Interface — the JSON "menu card" telling Ethers.js exact function names and parameter types). |
| **JSON-RPC over HTTP** *(often missed!)* | `http://127.0.0.1:8545` (`chainId: 31337`) | The wire protocol! Ethers.js does not use magic—it sends normal HTTP POST JSON messages like `eth_blockNumber`, `eth_getTransactionCount`, `eth_call` (free read), and `eth_sendRawTransaction` (signed write) to Hardhat port `8545`. |
| **BIP-32 / BIP-44 HD Wallets** *(often missed!)* | `src/lib/wallets.ts` | Generates deterministic test wallets `#0` (Admin), `#1` (AIT), `#2` (CNU), etc., mathematically from one 12-word phrase (`"test test ... junk"`). |
| **Solidity Events** *(often missed!)* | `CertificateIssued`, `CertificateRevoked`, etc. | Permanent, indexed audit receipts emitted inside mined blocks whenever governance actions or certificates change. |

### 3.2 Web Application, PDF/QR, Cryptography & Database
| Technology | Version / Location | Plain-English Job |
| :--- | :--- | :--- |
| **Next.js 15 + React 19** | `15.5.29` / `19.3.1` (`src/app/**`) | Full-stack framework serving both the browser UI pages (`/university`, `/student`, `/verifier`, `/verify`, `/admin`) and backend REST API routes (`/api/**`). |
| **Tailwind CSS 4 + Lucide** | `4.3.5` / `0.511.0` | Styling, layout, responsive UI components, and icons. |
| **TypeScript** | `5.8.3` | Strict compile-time type safety across UI, API, SQLite, and Solidity calls. |
| **Node.js `node:sqlite`** | Built into Node 24 (`src/lib/db.ts`) | Embedded relational database (`data/veriledger.db`) storing login accounts (`users`), off-chain certificate cache/PDF paths (`certificates`), and verification history (`verification_logs`). |
| **Node.js `node:crypto` (SHA-256)** | Built into Node (`src/lib/pdf.ts`) | Computes the unforgeable 32-byte (`0x...`) digital fingerprint of every generated or uploaded PDF file. |
| **Keccak-256** *(Ethereum's hash)* | Via `ethers.keccak256` & inside EVM | Hashes student emails (`studentEmailHash`) before storing on-chain for privacy, derives wallet addresses, and locates Solidity mapping storage slots in `O(1)` time. |
| **`pdf-lib`** | `1.17.1` (`src/lib/pdf.ts`) | Generates our official landscape A4 certificate PDFs with deterministic fixed dates (`CreationDate`/`ModificationDate` locked to `issueDate`) so re-generating produces the exact same bytes & hash. Also builds tampered sample PDFs for live demos! |
| **`qrcode`** | `1.5.4` (`src/lib/pdf.ts`) | Generates scannable QR PNG images containing `http://localhost:3000/verify?id=<certId>` with Reed-Solomon error correction Level `"M"`. |
| **`jsqr`** | `1.4.0` (`src/components/QrScannerPanel.tsx`) | Decodes QR codes directly in the browser from live webcam video frames or uploaded PNG/JPG QR images. |
| **`bcryptjs`** | `3.0.3` (`src/lib/seed.ts`, login/register) | Safely hashes user passwords with random salt before storing in SQLite (plain passwords are never stored). |
| **`jose` (JWT HS256)** | `6.3.0` (`src/lib/auth.ts`) | Creates tamper-proof signed browser session cookies (`veriledger_session`) valid for 7 days, signed using a 32-byte random secret in `data/.auth-secret`. |

---

## 4. How Cryptography Works Here (Simple Walkthroughs, No Scary Math!)

You only need to explain **five simple cryptographic tricks** cleanly to sound completely authoritative in your defense:

### 4.1 Cryptographic Hashing (`SHA-256` & `Keccak-256`) — *"The Blender Test"*
* **What it does:** Takes ANY file (whether 5 bytes or a 10 MB PDF) and scrambles it into a fixed **64-hex-character fingerprint** (`32 bytes`, like `0xec3e85f3...fb08`).
* **Two superpowers:**
  1. **One-way (like blending fruit into a smoothie):** You can blend strawberries into a smoothie (`PDF → Hash`), but you can NEVER turn the smoothie back into intact strawberries (`Hash ↛ PDF`).
  2. **Avalanche Effect:** Changing **one single byte** inside a PDF—like editing `"CGPA 2.80"` to `"CGPA 3.94"` or adding a single space—scrambles ~50% of the fingerprint completely.
* **Intuitive Toy Math Walkthrough:**
  Imagine a tiny rule: *convert each character to its ASCII number, multiply by position, add them, and take the remainder when dividing by 97 (`mod 97`).*
  * Suppose real word `"AIT"`: `(65×1 + 73×2 + 84×3) = 463`. Remainder `463 mod 97 = 75` (`4 × 97 = 388`, left over `75`).
  * Suppose a forger changes `"AIT"` by 1 letter to `"BIT"`: `66×1 + 73×2 + 84×3 = 464 mod 97 = 76`!
  * Now imagine doing 64 rounds of bit-scrambling (`SHA-256`) instead of simple `mod 97`: the fingerprint has **2^256** possibilities (more numbers than atoms in the observable universe). Guessing another PDF that gives the exact same SHA-256 hash would take **2^128** attempts—mathematically impossible in our lifetime.

### 4.2 Digital Signatures (`ECDSA`) — *"Signing Without Showing Your Secret Key"*
When University AIT issues a certificate, how does Ethereum prove AIT really sent it without AIT uploading its password/private key onto the public blockchain?
* Every university gets a mathematical **Key Pair**:
  * **Private Key (`k_priv`):** Secret number kept safely on the server (`src/lib/wallets.ts` in demo).
  * **Wallet Address (`0x7099...79C8`):** Public identity badge registered on `CertificateRegistry.sol`.
* **Simple Clock-Math Intuition (How Signing Works):**
  Suppose everybody agrees on a clock of size `23` (`mod 23`), and the university's secret key is `7`.
  1. The university wants to sign a transaction fingerprint `z = 9`. It picks a temporary one-time secret number `nonce = 5`, combines `(9 + 11×7) / 5 mod 23`, and gets signature proof `s = 8`.
  2. Notice what gets sent across the network: the transaction, `r = 11`, and `s = 8`. **The secret key `7` is NEVER sent!**
  3. Any verifier (or the EVM's built-in `ecrecover`) checks `(z/s + r/s × PublicBadge) mod 23`. Because of how elliptic curve math cancels out `(z + r·k_priv) / s`, the EVM mathematically recovers the signer's exact wallet address (`msg.sender = 0x7099...79C8`)!
  4. If a hacker changes even 1 field in the transaction, `z` changes, the math points to a random garbage address, and Solidity rejects it immediately (`"Caller is not an authorized university"`).

### 4.3 Deterministic HD Wallets (`BIP-44`) — *"One Master Key, Labeled Lockers"*
Instead of generating random disconnected wallets every reboot, Ethers.js takes one 12-word master phrase and walks path `m/44'/60'/0'/0/index`:
* `index = 0` → `0xf39F...2266` (VeriLedger Governance `owner` / Admin)
* `index = 1` → `0x7099...79C8` (Aurelia Institute of Technology — AIT)
* `index = 2` → `0x3C44...93BC` (Crestwood National University — CNU)
Every time you restart the project, Wallet `#1` is always AIT, matching what is saved in the database!

### 4.4 `O(1)` Instant Blockchain Lookup — *"Mailbox Number vs. Knocking on Every Door"*
Wait—if a university issues 1,000,000 certificates, won't `verifyById("CERT-2026-AIT-0001")` take forever looping through a list?
**No!** In `CertificateRegistry.sol`, we use Solidity `mapping`:
```solidity
mapping(string => Certificate) private certificates;
mapping(bytes32 => string) private hashToCertId;
```
Instead of looping (`O(N)`), the EVM computes `Keccak-256(certId + slotNumber)`, which jumps **directly to the exact storage slot address (`O(1)` instant jump)**—taking the same sub-millisecond time for 3 certificates or 10 million.

### 4.5 QR Error Correction & Passwords/Sessions
* **QR Code (`Level M`):** Uses Reed–Solomon error correction math to pack ~15% redundant recovery blocks inside the square pattern, so slightly blurry webcam photos or crumpled printouts still scan cleanly into `http://localhost:3000/verify?id=...`.
* **Passwords (`bcryptjs`) & Session Cookies (`jose`):** Passwords are scrambled with per-user salt before saving in SQLite (`users`). Logging in hands your browser an HTTP-only **JWT cookie** signed with HMAC SHA-256 (`HS256`), so a student cannot pretend to be a university registrar by editing browser storage.

---

## 5. How Frontend, Backend, Database & Blockchain Communicate

Here is the single most important architecture rule to remember for your presentation:

> **The browser (Frontend) NEVER talks directly to SQLite and NEVER talks directly to the Hardhat Blockchain.**  
> Everything flows through the **Next.js Backend API (`src/app/api/**`)**, which acts as the secure coordinator between the User, the Database (`data/veriledger.db` + PDF disk), and the Blockchain (`127.0.0.1:8545`).

```
+-----------------------+       HTTP (JSON / PDF / Cookies)      +---------------------------+
|   FRONTEND (Browser)  | <====================================> |  NEXT.JS BACKEND (/api/)  |
| React 19 UI + jsQR    |                                        |  Auth + PDF + Coordinator |
+-----------------------+                                        +-------------+-------------+
                                                                               |
                                            +----------------------------------+----------------------------------+
                                            | SQL + File I/O                                                      | Ethers.js JSON-RPC (Port 8545)
                                            v                                                                     v
                        +---------------------------------------+                             +---------------------------------------+
                        |     OFF-CHAIN DATABASE & FILES        |                             |    HARDHAT BLOCKCHAIN (Local EVM)     |
                        | - data/veriledger.db (SQLite tables)  |                             | - CertificateRegistry.sol Contract    |
                        | - data/certificates/*.pdf (PDF files) |                             | - Blocks, Nonces, pdfHash, Revoked    |
                        +---------------------------------------+                             +---------------------------------------+
```

### Trace Every Workflow Step-by-Step

#### Flow 0: Startup & Auto-Recovery (`npm run demo`)
1. `scripts/run-demo.mjs` compiles `CertificateRegistry.sol` (if needed), launches the local Hardhat EVM node on `http://127.0.0.1:8545`, and starts the Next.js server on `http://localhost:3000`.
2. On the first page request, `ensureChainReady()` (`src/lib/blockchain.ts`) seeds the 7 demo users in SQLite (`users` table), checks `.blockchain/deployment.json`, deploys `CertificateRegistry.sol` via Admin Wallet `#0`, calls `registerUniversity()` for AIT & CNU, generates initial PDFs, anchors them via `issueCertificate()`, and marks one specimen revoked (`CERT-2025-AIT-0003`) for demo testing.
3. **Resilience:** If the Hardhat node was restarted (losing temporary chain state), `deployAndSync()` sees the contract address has no code (`0x`), automatically redeploys, re-authorizes every university, and re-anchors SQLite certificates back onto the fresh chain!

#### Flow 1: Governance Admin Authorizing a New University (`/admin`)
1. Admin fills out the university form on `/admin` and clicks **Register & Authorize On-Chain**.
2. Frontend `fetch`es `POST /api/admin/universities`.
3. Backend verifies the JWT cookie (`user.role === "ADMIN"`), picks the next HD wallet index (`getHardhatAddress(walletIndex)`), and calls `registerUniversityOnChain()`.
4. Ethers.js signs the transaction with **Admin Wallet `#0`** and sends `eth_sendRawTransaction` to Hardhat `:8545`.
5. Solidity verifies `onlyOwner` (`msg.sender == owner`), stores the `University` struct, emits `UniversityRegistered`, and seals the block.
6. Backend saves the new university account row in SQLite (`users`) so its registrar can log in immediately.

#### Flow 2: University Issuing a Certificate (`/university`)
1. Registrar signs in and submits student details + degree + CGPA → Frontend sends `POST /api/certificates`.
2. Backend checks JWT (`role === "UNIVERSITY"`) and verifies `authorized === 1` and valid `wallet_index`.
3. Backend builds a unique `certId` (e.g., `CERT-2026-AIT-0001`), calls `generateCertificatePdf()` (`src/lib/pdf.ts`) to create the landscape A4 PDF + embedded QR code, writes it to `data/certificates/<certId>.pdf`, and computes `pdfHash = sha256HexPrefixed(pdfBytes)`.
4. Backend calls `issueCertificateOnChain()` inside a transaction queue (`withTxQueue()` + `nextNonce()` so parallel requests never collide on nonces!).
5. Ethers.js hashes student email privately (`ethers.keccak256(email)`), signs `issueCertificate(...)` with **that University's Wallet**, and broadcasts to `:8545`.
6. Solidity `onlyAuthorizedUniversity` confirms `msg.sender` is approved and checks `!certificates[certId].exists` & `hashToCertId[pdfHash]` is empty → stores `Certificate` on-chain → emits `CertificateIssued` → seals Block.
7. Backend receives `txHash` and `blockNumber`, then inserts a local cache row into SQLite `certificates` table (`pdf_path`, `tx_hash`, `block_number`, `student_email`, etc.).

#### Flow 3: Student Viewing & Downloading PDF (`/student`)
1. Student logs in → Frontend fetches `GET /api/certificates` → Backend filters certificates belonging to that student's email.
2. Student clicks **Download Official PDF** → `GET /api/certificates/[certId]/pdf` checks ownership and streams the exact saved bytes of `data/certificates/<certId>.pdf` (if the file was missing, it regenerates the exact identical PDF deterministically!).
3. Student attaches this PDF to job or university applications.

#### Flow 4: Employer Verifying in 3 Ways (`/verifier` or `/verify?id=...`)
Notice: **Verifiers can verify using Certificate ID, QR Code, OR PDF Upload — and ALL THREE query Ethereum directly (NOT SQLite) for the verdict!**

* **Path A & B — Certificate ID or QR Code:**
  1. Verifier pastes an ID or scans/uploads a QR PNG (`jsQR` in the browser extracts `http://localhost:3000/verify?id=CERT-...`).
  2. Frontend sends `POST /api/verify/id` → `extractCertIdFromInput()` pulls out the ID → `verifyByCertificateId()` calls read-only `contract.verifyById(certId)` on Hardhat `:8545` (**0 gas**).
  3. Backend logs the check into SQLite `verification_logs` and returns the verdict (`VALID`, `REVOKED`, or `NOT_FOUND`).

* **Path C — Direct PDF Upload (Strongest Anti-Forgery Test!):**
  1. Verifier drops the applicant's PDF file → Frontend uploads it (`multipart/form-data`) to `POST /api/verify/pdf`.
  2. Backend reads the raw uploaded bytes, computes `uploadedPdfHash = SHA-256(bytes)`, and also peeks inside PDF metadata/text (`extractClaimedCertIdFromPdf`) to see if it claims an ID like `CERT-2026-AIT-0001`.
  3. Backend queries Solidity `contract.verifyByHash(uploadedPdfHash)` on Hardhat `:8545`:
     * **Found & `revoked == false` → `VALID`** (exact byte-for-byte match!).
     * **Found & `revoked == true` → `REVOKED`** (genuine certificate, later canceled by university).
     * **Hash NOT found, BUT claimed ID IS on-chain → `TAMPERED`** (proves someone took a real certificate and edited text/grades!).
     * **Neither found → `NOT_FOUND`** (completely unknown fake document).
  4. Backend writes the audit entry to SQLite `verification_logs` and displays the green/red badge with SHA-256 digest, issuer wallet, block number, and revocation status.

#### Flow 5: Revocation & Security Resilience (`/university` → `POST /api/certificates/[certId]/revoke`)
* **What if someone hacked/deleted rows inside SQLite (`data/veriledger.db`) to hide a certificate or block revocation?**
  1. University's dashboard calls `GET /api/certificates` → Backend uses `listOnChainCertificates()`, which loops on-chain via `getTotalCertificates()` + `getCertIdAt(i)` directly on Ethereum—**not SQLite!** Even a deleted DB row still shows up tagged as recovered from chain!
  2. When the registrar clicks **Revoke**, `POST /api/certificates/[certId]/revoke` checks ownership & status directly on-chain (`verifyByCertificateId`), calls `revokeCertificateOnChain()`, permanently sets `revoked = true` inside Solidity, and updates SQLite only if that cache row still exists. Deleting SQLite rows **cannot** prevent revocation!

---

## 6. How Security Threat Scenarios Are Handled (Presentation Gold!)

| Threat Scenario | How VeriLedger Stops or Handles It |
| :--- | :--- |
| **1. Forger edits CGPA/name inside PDF** | Any 1-byte change flips the SHA-256 digest. Uploading the PDF calls `verifyByHash()`, misses the real hash, matches the claimed ID, and displays **TAMPERED** with both expected and uploaded hashes. |
| **2. Unauthorized university or random hacker tries issuing** | `issueCertificate()` has Solidity modifier `onlyAuthorizedUniversity`. Without Admin-whitelisted wallet `ECDSA` signature, the EVM rejects the transaction outright. |
| **3. Malicious insider/hacker edits SQLite database (`veriledger.db`)** | Employer verification reads **Ethereum smart contract storage**, not SQLite. Editing CGPA in SQLite does not alter on-chain `pdfHash` or student details—every forgery fails verification! |
| **4. Student deletes their row from SQLite to block revocation** | `listOnChainCertificates()` enumerates directly from `CertificateRegistry.sol`, and the revoke endpoint validates issuer authorization directly on-chain before permanently setting `revoked = true`. |
| **5. Malicious registrar replaces student info OR takes bribe to issue fake student** | Every issuance permanently stamps `msg.sender` (that registrar's wallet) + `block.timestamp` in an unerasable `CertificateIssued` event. In production, adding **Maker-Checker dual approval** (Clerk enters -> Controller of Examinations signs via Hardware Key Vault) + student institutional email/NID checks eliminates single-person bribery. |
| **6. Malicious Governance Admin (`owner`)** | In our prototype, 1 Admin key (`Wallet #0`) controls `owner` for easy demo. In national production, `owner` is replaced by an **M-of-N Consortium Multi-Sig** (e.g., 3-of-5 independent bodies like UGC, Ministry of Education, and university VCs) plus a **Timelock delay** so 1 rogue admin cannot approve fake universities alone. |

---

## 7. Quick Q&A Cheat Sheet for Your Presentation / Defense

1. **Q: Why didn't you store the whole PDF on the blockchain?**  
   *A: Storing megabytes of PDF data on Ethereum is slow, expensive, and exposes private student transcripts publicly forever. Industry best practice (Hybrid Architecture) keeps the PDF off-chain and stores only the tiny 32-byte SHA-256 fingerprint on-chain. That single fingerprint proves 100% integrity of the whole PDF.*

2. **Q: Isn't cryptocurrency illegal in Bangladesh? How can we deploy this here?**  
   *A: Cryptocurrency trading is prohibited, NOT blockchain technology itself. Because VeriLedger runs standard Solidity smart contracts, in real deployment across ~50 government universities in Bangladesh we deploy on a **permissioned consortium EVM** like **Hyperledger Besu** with `--min-gas-price=0`. Zero crypto tokens, zero public coins, zero fees.*

3. **Q: What happens if the student loses their PDF or the university loses its database?**  
   *A: Students can re-download their exact PDF anytime from `/student` (deterministic generation produces identical bytes & hash). And because `listOnChainCertificates()` reads all certificates directly from `CertificateRegistry.sol`, even losing off-chain SQLite rows does not erase blockchain truth or prevent revocation.*

4. **Q: What happens if an employer scans a printed paper certificate vs checking an uploaded PDF?**  
   *A: Scanning the QR code on paper checks the live blockchain record (`ID`/`QR`) to prove a genuine, unrevoked credential exists for that student. Uploading the actual PDF file checks **both** on-chain status **and** exact byte-for-byte SHA-256 integrity (`PDF Upload`).*

5. **Q: Why use Hardhat instead of deploying to a public testnet like Sepolia?**  
   *A: Hardhat gives us a real local EVM (`chainId: 31337`), instant deterministic blocks, zero internet dependency during live classroom presentations, and zero MetaMask popup friction for all 4 user roles.*
