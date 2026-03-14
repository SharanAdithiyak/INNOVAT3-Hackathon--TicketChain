"use client";
import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useWallet } from "../context/WalletContext";
import { shortenAddress } from "../lib/wallet";

const LINKS = [
  { to: "/",           label: "Events",    icon: "🎪" },
  { to: "/my-tickets", label: "My Tickets",icon: "🎟" },
  { to: "/verify",     label: "Verify",    icon: "🔍" },
];

export default function Navbar() {
  const location = useLocation();
  const { account, isConnected, isConnecting, error, connect, disconnect } = useWallet();
  const [menuOpen, setMenuOpen] = useState(false);
  const [showError, setShowError] = useState(false);

  // Show error banner whenever a wallet error occurs
  React.useEffect(() => {
    if (error) setShowError(true);
  }, [error]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <nav className="navbar">
        <div className="container">
          {/* Logo */}
          <Link to="/" className="navbar-logo" onClick={closeMenu}>
            <div className="navbar-logo-icon">🎟</div>
            TicketChain
          </Link>

          {/* Desktop nav links */}
          <ul className="navbar-links">
            {LINKS.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className={location.pathname === l.to ? "active" : ""}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>

          {/* Desktop wallet + mobile hamburger */}
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {isConnected && account ? (
              <button
                className="wallet-btn-connected"
                onClick={disconnect}
                title="Click to disconnect"
              >
                <span className="wallet-dot" />
                <div className="wallet-avatar">{account.slice(2, 4).toUpperCase()}</div>
                <span className="wallet-addr">{shortenAddress(account)}</span>
              </button>
            ) : (
              <button
                className="btn btn-primary btn-sm"
                onClick={connect}
                disabled={isConnecting}
              >
                {isConnecting
                  ? <><span className="spinner" style={{ width: 14, height: 14 }} /> Connecting…</>
                  : <>🦊 Connect Wallet</>}
              </button>
            )}

            {/* Hamburger — mobile only */}
            <button
              className={`hamburger ${menuOpen ? "hamburger--open" : ""}`}
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              <span /><span /><span />
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile drawer */}
      <div className={`mobile-drawer ${menuOpen ? "mobile-drawer--open" : ""}`}>
        <div className="mobile-drawer-inner">
          {LINKS.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className={`mobile-nav-link ${location.pathname === l.to ? "active" : ""}`}
              onClick={closeMenu}
            >
              <span className="mobile-nav-icon">{l.icon}</span>
              {l.label}
            </Link>
          ))}

          <div className="mobile-drawer-divider" />

          {isConnected && account ? (
            <button
              className="btn btn-danger btn-full"
              onClick={() => { disconnect(); closeMenu(); }}
            >
              🔌 Disconnect Wallet
            </button>
          ) : (
            <button
              className="btn btn-primary btn-full"
              onClick={() => { connect(); closeMenu(); }}
              disabled={isConnecting}
            >
              {isConnecting ? "Connecting…" : "🦊 Connect MetaMask"}
            </button>
          )}
        </div>
      </div>

      {/* Overlay backdrop */}
      {menuOpen && (
        <div className="mobile-overlay" onClick={closeMenu} />
      )}
      {/* Error banner */}
      {showError && error && (
        <div style={{
          background: "rgba(239,68,68,0.12)", borderTop: "1px solid rgba(239,68,68,0.4)",
          padding: "10px 24px", display: "flex", alignItems: "center",
          justifyContent: "space-between", gap: 12, fontSize: ".88rem", color: "#fca5a5",
        }}>
          <span>⚠️ {error}</span>
          <button onClick={() => setShowError(false)}
            style={{ background:"none", border:"none", color:"#fca5a5", cursor:"pointer", fontSize:"1rem" }}
          >✕</button>
        </div>
      )}
    </>
  );
}
