import { ethers } from "ethers";
import { EVENT_TICKET_ABI, CONTRACT_ADDRESS } from "./contract";

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
      on: (event: string, handler: (...args: unknown[]) => void) => void;
      removeListener: (event: string, handler: (...args: unknown[]) => void) => void;
      isMetaMask?: boolean;
    };
  }
}

export function isMetaMaskInstalled(): boolean {
  return typeof window !== "undefined" && !!window.ethereum?.isMetaMask;
}

const CHAIN_ID = parseInt(import.meta.env.VITE_CHAIN_ID || "11155111");
const CHAIN_HEX = "0x" + CHAIN_ID.toString(16);

/** Switch MetaMask to the correct network, adding it if necessary. */
async function switchToCorrectChain(): Promise<void> {
  try {
    await window.ethereum!.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: CHAIN_HEX }],
    });
  } catch (err: unknown) {
    // Error code 4902 = chain not added yet — add it
    if ((err as { code?: number }).code === 4902) {
      const isLocalhost = CHAIN_ID === 31337;
      await window.ethereum!.request({
        method: "wallet_addEthereumChain",
        params: [{
          chainId: CHAIN_HEX,
          chainName: isLocalhost ? "Hardhat Local" : "Ethereum Sepolia",
          nativeCurrency: { name: "ETH", symbol: "ETH", decimals: 18 },
          rpcUrls: isLocalhost
            ? ["http://127.0.0.1:8545"]
            : ["https://rpc.sepolia.org"],
          blockExplorerUrls: isLocalhost
            ? []
            : ["https://sepolia.etherscan.io"],
        }],
      });
    } else {
      throw err;
    }
  }
}

export async function connectWallet(): Promise<string> {
  if (!isMetaMaskInstalled()) {
    throw new Error("MetaMask is not installed. Please install it from metamask.io");
  }
  // First request accounts (triggers MetaMask popup)
  const accounts = (await window.ethereum!.request({
    method: "eth_requestAccounts",
  })) as string[];

  // Then ensure we're on the right chain
  await switchToCorrectChain();

  return accounts[0];
}

export async function getAccounts(): Promise<string[]> {
  if (!isMetaMaskInstalled()) return [];
  return (await window.ethereum!.request({ method: "eth_accounts" })) as string[];
}

export function getProvider(): ethers.BrowserProvider {
  if (!window.ethereum) throw new Error("No wallet provider found");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return new ethers.BrowserProvider(window.ethereum as any);
}


export async function getSigner(): Promise<ethers.JsonRpcSigner> {
  return getProvider().getSigner();
}

export async function getReadContract(): Promise<ethers.Contract> {
  return new ethers.Contract(CONTRACT_ADDRESS, EVENT_TICKET_ABI, getProvider());
}

export async function getWriteContract(): Promise<ethers.Contract> {
  return new ethers.Contract(CONTRACT_ADDRESS, EVENT_TICKET_ABI, await getSigner());
}

export function shortenAddress(address: string): string {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}
