import { HDNodeWallet, Mnemonic } from "ethers";

// Hardhat's standard deterministic local development mnemonic.
// Used exclusively for the zero-config local demo node (chainId 31337).
const HARDHAT_MNEMONIC =
  "test test test test test test test test test test test junk";

export function getHardhatWallet(index: number): HDNodeWallet {
  if (index < 0 || index > 19) {
    throw new Error(`Hardhat demo wallet index out of range: ${index}`);
  }
  const mnemonic = Mnemonic.fromPhrase(HARDHAT_MNEMONIC);
  return HDNodeWallet.fromMnemonic(mnemonic, `m/44'/60'/0'/0/${index}`);
}

export function getHardhatAddress(index: number): string {
  return getHardhatWallet(index).address;
}
