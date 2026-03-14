import React from "react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          {/* Brand */}
          <div className="footer-brand">
            <div className="footer-logo">
              <span className="navbar-logo-icon">🎟</span>
              <span style={{
                fontFamily: "'Space Grotesk', sans-serif",
                fontWeight: 700,
                fontSize: "1.2rem",
                background: "linear-gradient(135deg,#7c3aed,#06b6d4)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}>
                TicketChain
              </span>
            </div>
            <p className="footer-desc">
              The next generation of event ticketing. Mint, own, and verify tickets
              as NFTs on the Ethereum blockchain.
            </p>
            <div className="footer-badges">
              <span className="badge badge-purple">⛓ Ethereum</span>
              <span className="badge badge-cyan">📦 IPFS</span>
              <span className="badge badge-green">🔒 ERC-721</span>
            </div>
          </div>

          {/* Nav links */}
          <div>
            <h4 className="footer-heading">Platform</h4>
            <ul className="footer-links">
              <li><Link to="/">Browse Events</Link></li>
              <li><Link to="/my-tickets">My Tickets</Link></li>
              <li><Link to="/verify">Verify Ticket</Link></li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="footer-heading">Resources</h4>
            <ul className="footer-links">
              <li><a href="https://metamask.io" target="_blank" rel="noreferrer">MetaMask →</a></li>
              <li><a href="https://pinata.cloud" target="_blank" rel="noreferrer">Pinata IPFS →</a></li>
              <li><a href="https://sepolia.etherscan.io" target="_blank" rel="noreferrer">Sepolia Explorer →</a></li>
              <li><a href="https://hardhat.org" target="_blank" rel="noreferrer">Hardhat →</a></li>
            </ul>
          </div>

          {/* Tech stack */}
          <div>
            <h4 className="footer-heading">Tech Stack</h4>
            <ul className="footer-links footer-stack">
              <li>⚛️ React + Vite</li>
              <li>📜 Solidity 0.8.20</li>
              <li>🔧 Hardhat</li>
              <li>⚡ Ethers.js v6</li>
              <li>🌐 IPFS / Pinata</li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="footer-bottom">
          <p style={{ color: "var(--text-muted)", fontSize: ".85rem" }}>
            © {new Date().getFullYear()} TicketChain. Built on Ethereum. Open source.
          </p>
          <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
            <span style={{ fontSize: ".8rem", color: "var(--text-muted)" }}>
              Powered by
            </span>
            <span className="badge badge-purple" style={{ fontSize: ".7rem" }}>ERC-721</span>
            <span className="badge badge-cyan" style={{ fontSize: ".7rem" }}>IPFS</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
