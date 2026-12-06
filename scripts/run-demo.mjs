import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const RPC_URL = process.env.RPC_URL || "http://127.0.0.1:8545";
const PORT = process.env.PORT || "3000";
const ARTIFACT_PATH = path.join(
  process.cwd(),
  "artifacts",
  "contracts",
  "CertificateRegistry.sol",
  "CertificateRegistry.json"
);

async function isRpcReady() {
  try {
    const res = await fetch(RPC_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_blockNumber", params: [] }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function waitForRpc(timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await isRpcReady()) return true;
    await new Promise((r) => setTimeout(r, 350));
  }
  return false;
}

async function main() {
  if (!fs.existsSync(ARTIFACT_PATH)) {
    console.log("Compiling Solidity smart contracts...");
    const compile = spawnSync("npx", ["hardhat", "compile"], {
      stdio: "inherit",
      env: { ...process.env, CI: "true" },
    });
    if (compile.status !== 0) {
      process.exit(compile.status ?? 1);
    }
  }

  let hardhatProc = null;
  const alreadyUp = await isRpcReady();

  if (alreadyUp) {
    console.log(`Reusing running Hardhat node at ${RPC_URL}`);
  } else {
    console.log("Starting local Hardhat Ethereum node on http://127.0.0.1:8545 ...");
    hardhatProc = spawn("npx", ["hardhat", "node"], {
      stdio: ["ignore", "pipe", "pipe"],
      env: { ...process.env, CI: "true" },
    });

    hardhatProc.stdout.on("data", (chunk) => {
      const text = chunk.toString();
      if (text.includes("Started HTTP") || text.includes("Error")) {
        process.stdout.write(`[hardhat] ${text}`);
      }
    });
    hardhatProc.stderr.on("data", (chunk) => {
      process.stderr.write(`[hardhat] ${chunk.toString()}`);
    });

    const ok = await waitForRpc();
    if (!ok) {
      console.error("Hardhat node failed to respond on port 8545.");
      hardhatProc.kill("SIGTERM");
      process.exit(1);
    }
    console.log("Hardhat local EVM ready.");
  }

  console.log(`Starting Next.js demo portal on http://localhost:${PORT} ...`);
  const nextProc = spawn("npx", ["next", "dev", "-p", PORT], {
    stdio: "inherit",
    env: { ...process.env, RPC_URL },
  });

  const cleanup = () => {
    if (nextProc && !nextProc.killed) nextProc.kill("SIGTERM");
    if (hardhatProc && !hardhatProc.killed) hardhatProc.kill("SIGTERM");
  };

  process.on("SIGINT", () => {
    cleanup();
    process.exit(0);
  });
  process.on("SIGTERM", () => {
    cleanup();
    process.exit(0);
  });

  nextProc.on("exit", (code) => {
    if (hardhatProc && !hardhatProc.killed) hardhatProc.kill("SIGTERM");
    process.exit(code ?? 0);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
