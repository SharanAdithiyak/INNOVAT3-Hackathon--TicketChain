import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ethers } from "ethers";
import { useEvents, useMintTicket } from "../hooks/useContract";
import { useWallet } from "../context/WalletContext";

export default function BuyTicket() {
  const { id }                           = useParams<{ id: string }>();
  const navigate                         = useNavigate();
  const { events, loading }              = useEvents();
  const { mint, minting, txHash, tokenId, error: mintError } = useMintTicket();
  const { account, isConnected, connect } = useWallet();
  const [success, setSuccess]            = useState(false);

  const event = events.find((e) => Number(e.id) === Number(id));

  // Redirect if event not found
  useEffect(() => {
    if (!loading && events.length > 0 && !event) navigate("/");
  }, [loading, events, event, navigate]);

  const handleMint = async () => {
    if (!event || !account) return;
    const result = await mint(event, account);
    if (result !== null) setSuccess(true);
  };

  if (loading) {
    return (
      <div className="page-wrapper">
        <div className="container" style={{ paddingTop: 48 }}>
          <div className="buy-container">
            <div className="buy-grid">
              <div>
                <div className="skeleton" style={{ height: 280, borderRadius: 20 }} />
                <div style={{ marginTop: 24, display:"flex", flexDirection:"column", gap:12 }}>
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="skeleton" style={{ height: 16 }} />
                  ))}
                </div>
              </div>
              <div className="skeleton" style={{ height: 360, borderRadius: 20 }} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!event) return null;

  const isFree    = event.price === BigInt(0);
  const isSoldOut = event.maxSupply > 0 && event.minted >= event.maxSupply;
  const remaining = event.maxSupply > 0 ? Number(event.maxSupply) - Number(event.minted) : null;

  return (
    <div className="page-wrapper">
      {/* ── Success overlay ──────────────────────────────────────────── */}
      {success && (
        <div className="success-overlay">
          <div className="success-card">
            <div className="success-icon">🎉</div>
            <h2 style={{ fontSize:"1.8rem", marginBottom:8 }}>Ticket Minted!</h2>
            <p style={{ color:"var(--text-secondary)", marginBottom:24, lineHeight:1.6 }}>
              Your NFT ticket has been minted and sent to your wallet.
              {tokenId !== null && <> Token ID: <strong style={{ color:"var(--purple-light)" }}>#{tokenId}</strong></>}
            </p>
            {txHash && (
              <p style={{ fontSize:".8rem", color:"var(--text-muted)", marginBottom:24, wordBreak:"break-all" }}>
                Tx: {txHash.slice(0, 28)}…
              </p>
            )}
            <div style={{ display:"flex", gap:12, justifyContent:"center", flexWrap:"wrap" }}>
              <button className="btn btn-primary" onClick={() => navigate("/my-tickets")}>
                View My Tickets →
              </button>
              <button className="btn btn-secondary" onClick={() => { setSuccess(false); navigate("/"); }}>
                Browse Events
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="container" style={{ paddingTop: 48 }}>
        {/* Back button */}
        <button className="btn btn-secondary btn-sm" onClick={() => navigate("/")} style={{ marginBottom: 32 }}>
          ← Back to Events
        </button>

        <div className="buy-container">
          <div className="buy-grid">
            {/* Left — Event details */}
            <div>
              <div className="buy-image">🎟</div>

              <div style={{ marginTop: 32 }}>
                <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:16 }}>
                  <span className="badge badge-purple">🎟 NFT Ticket</span>
                  {isFree && <span className="badge badge-green">Free</span>}
                  {isSoldOut && <span className="badge badge-red">Sold Out</span>}
                </div>

                <h1 style={{ fontSize:"clamp(1.6rem,3vw,2.2rem)", marginBottom:16 }}>{event.name}</h1>

                <div style={{ display:"flex", flexDirection:"column", gap:12, color:"var(--text-secondary)", fontSize:".95rem" }}>
                  <div style={{ display:"flex", gap:10 }}>
                    <span>📅</span>
                    <span>{new Date(event.date).toLocaleDateString("en-US",{ weekday:"long", year:"numeric", month:"long", day:"numeric" })}</span>
                  </div>
                  <div style={{ display:"flex", gap:10 }}>
                    <span>📍</span>
                    <span>{event.venue}</span>
                  </div>
                  <div style={{ display:"flex", gap:10 }}>
                    <span>🎟</span>
                    <span>
                      {remaining !== null
                        ? `${remaining} of ${Number(event.maxSupply)} tickets remaining`
                        : "Unlimited tickets available"}
                    </span>
                  </div>
                  <div style={{ display:"flex", gap:10 }}>
                    <span>⛓</span>
                    <span>Minted on Ethereum — stored permanently on IPFS</span>
                  </div>
                </div>

                {/* What you get */}
                <div className="card" style={{ padding: 24, marginTop: 32 }}>
                  <h3 style={{ fontSize:"1rem", marginBottom:12, color:"var(--text-secondary)", textTransform:"uppercase", letterSpacing:".06em", fontFamily:"Inter" }}>
                    What you get
                  </h3>
                  {[
                    "Unique ERC-721 NFT ticket in your wallet",
                    "Tamper-proof blockchain verification",
                    "Metadata stored permanently on IPFS",
                    "Transferable to any Ethereum address",
                  ].map((item) => (
                    <div key={item} style={{ display:"flex", gap:10, padding:"8px 0", borderTop:"1px solid var(--border)", fontSize:".9rem", color:"var(--text-secondary)" }}>
                      <span style={{ color:"var(--green)" }}>✓</span>
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right — Buy sidebar */}
            <div className="buy-sidebar">
              <h2 className="buy-sidebar-title">{event.name}</h2>
              <p className="buy-sidebar-meta">{event.date} · {event.venue}</p>

              {/* Price box */}
              <div className="buy-price-box">
                <div className="buy-price-label">Ticket Price</div>
                <div className={`buy-price-value ${isFree ? "event-price-free" : ""}`}>
                  {isFree ? "FREE" : `${ethers.formatEther(event.price)} ETH`}
                </div>
              </div>

              {/* Info items */}
              <div className="buy-info-list">
                {[
                  { icon:"⛽", label:"+ Gas fee (network variable)" },
                  { icon:"🔐", label:"Ownership verified on-chain"  },
                  { icon:"📦", label:"Stored on IPFS forever"       },
                  { icon:"🔄", label:"Transferable anytime"          },
                ].map((item) => (
                  <div key={item.label} className="buy-info-item">
                    <span>{item.icon}</span> {item.label}
                  </div>
                ))}
              </div>

              {/* Mint error */}
              {mintError && (
                <div className="alert alert-error" style={{ marginBottom:16 }}>
                  <span>❌</span>
                  <span style={{ fontSize:".85rem" }}>
                    {mintError.includes("user rejected")
                      ? "Transaction cancelled by user."
                      : mintError.length > 120
                        ? mintError.slice(0, 120) + "…"
                        : mintError}
                  </span>
                </div>
              )}

              {/* CTA */}
              {!isConnected ? (
                <button className="btn btn-primary btn-full" onClick={connect}>
                  🦊 Connect Wallet to Buy
                </button>
              ) : isSoldOut ? (
                <button className="btn btn-secondary btn-full" disabled>Sold Out</button>
              ) : !event.active ? (
                <button className="btn btn-secondary btn-full" disabled>Event Cancelled</button>
              ) : (
                <button
                  className="btn btn-mint btn-full"
                  onClick={handleMint}
                  disabled={minting}
                >
                  {minting ? (
                    <><span className="spinner" style={{ width:18, height:18 }} /> Minting…</>
                  ) : (
                    <>✨ {isFree ? "Claim Free Ticket" : `Mint for ${ethers.formatEther(event.price)} ETH`}</>
                  )}
                </button>
              )}

              {isConnected && (
                <p style={{ textAlign:"center", fontSize:".78rem", color:"var(--text-muted)", marginTop:12 }}>
                  Connected: {account?.slice(0, 8)}…{account?.slice(-4)}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
