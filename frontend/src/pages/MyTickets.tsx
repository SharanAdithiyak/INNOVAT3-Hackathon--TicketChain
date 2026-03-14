import React from "react";
import { Link } from "react-router-dom";
import { useMyTickets } from "../hooks/useContract";
import { useWallet } from "../context/WalletContext";
import TicketCard from "../components/TicketCard";

export default function MyTickets() {
  const { account, isConnected, connect, isConnecting } = useWallet();
  const { tickets, loading, error, refetch } = useMyTickets(account);

  return (
    <div className="page-wrapper">
      <div className="container">
        {/* Page header */}
        <div className="page-header">
          <div className="page-header-label">🎟 Your Collection</div>
          <h1>My NFT Tickets</h1>
          <p>All event tickets owned by your connected wallet.</p>
        </div>

        {/* Not connected */}
        {!isConnected && (
          <div className="connect-banner">
            <div className="connect-banner-icon">🦊</div>
            <h2>Connect Your Wallet</h2>
            <p>Connect MetaMask to view your NFT tickets.</p>
            <button className="btn btn-primary btn-lg" onClick={connect} disabled={isConnecting}>
              {isConnecting
                ? <><span className="spinner" style={{ width:16, height:16 }} /> Connecting…</>
                : <>🦊 Connect MetaMask</>
              }
            </button>
          </div>
        )}

        {/* Connected */}
        {isConnected && (
          <>
            {/* Controls */}
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:32, flexWrap:"wrap", gap:12 }}>
              <p style={{ color:"var(--text-secondary)", fontSize:".9rem" }}>
                Wallet: <code style={{ color:"var(--purple-light)", fontSize:".85rem" }}>{account}</code>
              </p>
              <button className="btn btn-secondary btn-sm" onClick={refetch} disabled={loading}>
                {loading ? <span className="spinner" style={{ width:14, height:14 }} /> : "↻ Refresh"}
              </button>
            </div>

            {/* Error */}
            {error && (
              <div className="alert alert-error" style={{ marginBottom:24 }}>
                <span>❌</span>
                <div>{error}</div>
              </div>
            )}

            {/* Loading skeletons */}
            {loading && (
              <div className="tickets-grid">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="ticket-card">
                    <div className="skeleton" style={{ height: 160 }} />
                    <div style={{ padding: 20, display:"flex", flexDirection:"column", gap:10 }}>
                      <div className="skeleton" style={{ height: 10, width:"40%" }} />
                      <div className="skeleton" style={{ height: 20, width:"80%" }} />
                      <div className="skeleton" style={{ height: 14, width:"60%" }} />
                      <div className="skeleton" style={{ height: 14, width:"50%" }} />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Empty */}
            {!loading && !error && tickets.length === 0 && (
              <div className="empty-state">
                <div className="empty-state-icon">🎪</div>
                <h3>No Tickets Yet</h3>
                <p>You haven't minted any tickets. Browse upcoming events to get started.</p>
                <Link to="/" className="btn btn-primary" style={{ marginTop: 24, display:"inline-flex" }}>
                  Browse Events →
                </Link>
              </div>
            )}

            {/* Tickets grid */}
            {!loading && tickets.length > 0 && (
              <>
                <div style={{ marginBottom: 24 }}>
                  <span className="badge badge-purple">{tickets.length} Ticket{tickets.length !== 1 ? "s" : ""}</span>
                </div>
                <div className="tickets-grid">
                  {tickets.map((t) => (
                    <TicketCard key={String(t.tokenId)} ticket={t} />
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
