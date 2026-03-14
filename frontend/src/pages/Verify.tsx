import React, { useState } from "react";
import { useVerifyTicket } from "../hooks/useContract";
import { shortenAddress } from "../lib/wallet";

export default function Verify() {
  const [walletInput,  setWalletInput]  = useState("");
  const [tokenInput,   setTokenInput]   = useState("");
  const { verify, result, loading, error } = useVerifyTicket();

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const tokenId = parseInt(tokenInput, 10);
    if (!walletInput || isNaN(tokenId)) return;
    verify(walletInput.trim(), tokenId);
  };

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="page-header">
          <div className="page-header-label">🔍 On-Chain Check</div>
          <h1>Verify a Ticket</h1>
          <p>Check whether a wallet address holds a specific NFT ticket using the blockchain.</p>
        </div>

        <div className="verify-container">
          {/* Form */}
          <form onSubmit={handleVerify} className="card" style={{ padding:32 }}>
            <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
              <div className="form-group">
                <label className="form-label" htmlFor="wallet-input">Wallet Address</label>
                <input
                  id="wallet-input"
                  className="form-input"
                  placeholder="0x..."
                  value={walletInput}
                  onChange={(e) => setWalletInput(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="token-input">Token ID</label>
                <input
                  id="token-input"
                  className="form-input"
                  placeholder="e.g. 0"
                  type="number"
                  min={0}
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-full"
                disabled={loading || !walletInput || !tokenInput}
              >
                {loading
                  ? <><span className="spinner" style={{ width:18, height:18 }} /> Checking…</>
                  : <>🔍 Verify on Blockchain</>
                }
              </button>
            </div>
          </form>

          {/* Error */}
          {error && (
            <div className="alert alert-error" style={{ marginTop:24 }}>
              <span>❌</span>
              <span>{error.includes("Token does not exist") ? "Token ID does not exist on the contract." : error}</span>
            </div>
          )}

          {/* Result */}
          {result && (
            <div className={`verify-result ${result.isOwner ? "valid" : "invalid"}`}>
              <div className="verify-status">
                <div className={`verify-status-icon ${result.isOwner ? "valid" : "invalid"}`}>
                  {result.isOwner ? "✅" : "❌"}
                </div>
                <div>
                  <h2 style={{ fontSize:"1.3rem", marginBottom:4 }}>
                    {result.isOwner ? "Ticket Verified" : "Not the Owner"}
                  </h2>
                  <p style={{ color:"var(--text-secondary)", fontSize:".9rem" }}>
                    {result.isOwner
                      ? "This wallet holds the specified NFT ticket."
                      : "This wallet does not own this ticket."}
                  </p>
                </div>
              </div>

              <div className="verify-info-grid">
                <div className="verify-info-item">
                  <span className="verify-info-label">Token ID</span>
                  <span className="verify-info-value">#{Number(result.info.tokenId)}</span>
                </div>

                {result.event && (
                  <>
                    <div className="verify-info-item">
                      <span className="verify-info-label">Event</span>
                      <span className="verify-info-value">{result.event.name}</span>
                    </div>
                    <div className="verify-info-item">
                      <span className="verify-info-label">Date</span>
                      <span className="verify-info-value">{result.event.date}</span>
                    </div>
                    <div className="verify-info-item">
                      <span className="verify-info-label">Venue</span>
                      <span className="verify-info-value">{result.event.venue}</span>
                    </div>
                  </>
                )}

                <div className="verify-info-item" style={{ gridColumn:"1/-1" }}>
                  <span className="verify-info-label">Current Owner</span>
                  <span className="verify-info-value" style={{ fontFamily:"monospace", fontSize:".85rem" }}>
                    {result.info.owner}
                  </span>
                </div>

                <div className="verify-info-item" style={{ gridColumn:"1/-1" }}>
                  <span className="verify-info-label">Queried Wallet</span>
                  <span className="verify-info-value" style={{ fontFamily:"monospace", fontSize:".85rem" }}>
                    {walletInput}
                    {result.isOwner && (
                      <span className="badge badge-green" style={{ marginLeft:8 }}>Match ✓</span>
                    )}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Info box */}
          <div className="alert alert-info" style={{ marginTop: 24 }}>
            <span>ℹ️</span>
            <div>
              <strong>How it works:</strong> The verification queries the smart contract directly.
              No database — ownership is read in real-time from the blockchain.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
