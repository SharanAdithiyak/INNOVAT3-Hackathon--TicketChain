import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import {
  connectWallet as connectWalletFn,
  getAccounts,
  isMetaMaskInstalled,
} from "../lib/wallet";

interface WalletContextType {
  account:      string | null;
  isConnected:  boolean;
  isConnecting: boolean;
  error:        string | null;
  connect:      () => Promise<void>;
  disconnect:   () => void;
}

const WalletContext = createContext<WalletContextType>({
  account:      null,
  isConnected:  false,
  isConnecting: false,
  error:        null,
  connect:      async () => {},
  disconnect:   () => {},
});

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [account,      setAccount]      = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error,        setError]        = useState<string | null>(null);

  // Restore session on mount
  useEffect(() => {
    if (!isMetaMaskInstalled()) return;
    getAccounts().then((accounts) => {
      if (accounts.length > 0) setAccount(accounts[0]);
    });
  }, []);

  // MetaMask account-change listener
  useEffect(() => {
    if (!isMetaMaskInstalled()) return;

    const handleAccountsChanged = (accounts: unknown) => {
      const accs = accounts as string[];
      setAccount(accs.length > 0 ? accs[0] : null);
    };

    window.ethereum!.on("accountsChanged", handleAccountsChanged);
    return () => {
      window.ethereum!.removeListener("accountsChanged", handleAccountsChanged);
    };
  }, []);

  const connect = useCallback(async () => {
    setError(null);
    setIsConnecting(true);
    try {
      const acc = await connectWalletFn();
      setAccount(acc);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to connect wallet";
      setError(msg);
    } finally {
      setIsConnecting(false);
    }
  }, []);

  const disconnect = useCallback(() => {
    setAccount(null);
  }, []);

  return (
    <WalletContext.Provider
      value={{ account, isConnected: !!account, isConnecting, error, connect, disconnect }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  return useContext(WalletContext);
}
