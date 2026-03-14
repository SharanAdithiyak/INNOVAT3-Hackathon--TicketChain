import React, { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ethers } from "ethers";
import { useEvents, EventData } from "../hooks/useContract";
import { useWallet } from "../context/WalletContext";
import EventCard from "../components/EventCard";

type FilterTab = "all" | "upcoming" | "free" | "today";
type SortKey   = "date" | "price-asc" | "price-desc" | "spots";

const TODAY = new Date().toISOString().slice(0, 10); // "YYYY-MM-DD"

function isFuture(date: string)  { return date >= TODAY; }
function isToday(date: string)   { return date === TODAY; }

export default function Home() {
  const { events, loading, error, refetch } = useEvents();
  const { isConnected, connect, isConnecting } = useWallet();
  const navigate = useNavigate();

  const [search,    setSearch]    = useState("");
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [sortKey,   setSortKey]   = useState<SortKey>("date");

  // ── Derived stats ────────────────────────────────────────────────────────
  const upcoming  = events.filter((e) => e.active && isFuture(e.date));
  const freeCount = events.filter((e) => e.price === BigInt(0) && e.active).length;
  const todayCount= events.filter((e) => isToday(e.date) && e.active).length;
  const totalMinted = events.reduce((a, e) => a + Number(e.minted), 0);

  // ── Featured = earliest upcoming event ───────────────────────────────────
  const featured: EventData | null = useMemo(() => {
    if (!upcoming.length) return null;
    return [...upcoming].sort((a, b) => a.date.localeCompare(b.date))[0];
  }, [upcoming]);

  // ── Filtered + sorted list ────────────────────────────────────────────────
  const filtered = useMemo(() => {
    let list = [...events];

    // Tab filter
    if (activeTab === "upcoming") list = list.filter((e) => e.active && isFuture(e.date));
    if (activeTab === "free")     list = list.filter((e) => e.price === BigInt(0) && e.active);
    if (activeTab === "today")    list = list.filter((e) => isToday(e.date) && e.active);

    // Search filter
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (e) =>
          e.name.toLowerCase().includes(q) ||
          e.venue.toLowerCase().includes(q) ||
          e.date.includes(q)
      );
    }

    // Sort
    if (sortKey === "date")       list.sort((a, b) => a.date.localeCompare(b.date));
    if (sortKey === "price-asc")  list.sort((a, b) => (a.price < b.price ? -1 : 1));
    if (sortKey === "price-desc") list.sort((a, b) => (a.price > b.price ? -1 : 1));
    if (sortKey === "spots")      list.sort((a, b) => {
      const ra = Number(a.maxSupply) - Number(a.minted);
      const rb = Number(b.maxSupply) - Number(b.minted);
      return rb - ra;
    });

    return list;
  }, [events, activeTab, search, sortKey]);

  const TABS: { key: FilterTab; label: string; count: number }[] = [
    { key: "all",      label: "All Events",  count: events.length  },
    { key: "upcoming", label: "Upcoming",    count: upcoming.length },
    { key: "free",     label: "Free",        count: freeCount       },
    { key: "today",    label: "Today",       count: todayCount      },
  ];

  return (
    <div>
      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <section className="hero">
        <div className="hero-bg">
          <div className="hero-orb hero-orb-1" />
          <div className="hero-orb hero-orb-2" />
          <div className="hero-orb hero-orb-3" />
        </div>
        <div className="container hero-content">
          <div className="hero-eyebrow">
            <span>⛓</span> Powered by Ethereum &amp; IPFS
          </div>
          <h1>
            The Future of<br />
            <span className="gradient-text">Event Tickets</span>
          </h1>
          <p className="hero-desc">
            Mint, own, and verify event tickets as NFTs. Zero fraud.
            Full ownership. Stored forever on the blockchain.
          </p>
          <div className="hero-actions">
            {!isConnected ? (
              <button className="btn btn-primary btn-lg" onClick={connect} disabled={isConnecting}>
                {isConnecting
                  ? <><span className="spinner" style={{ width:16, height:16 }} /> Connecting…</>
                  : <>🦊 Connect MetaMask</>}
              </button>
            ) : (
              <Link to="/my-tickets" className="btn btn-primary btn-lg">🎟 View My Tickets</Link>
            )}
            <Link to="/verify" className="btn btn-secondary btn-lg">🔍 Verify a Ticket</Link>
          </div>

          {events.length > 0 && (
            <div className="hero-stats">
              {[
                { value: events.length,     label: "Events Listed"   },
                { value: totalMinted,        label: "Tickets Minted"  },
                { value: upcoming.length,    label: "Upcoming Events" },
                { value: freeCount,          label: "Free Events"     },
              ].map((s) => (
                <div key={s.label} style={{ textAlign:"center" }}>
                  <div className="hero-stat-value">{s.value}</div>
                  <div className="hero-stat-label">{s.label}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Featured Upcoming Event ───────────────────────────────────────── */}
      {featured && !loading && (
        <section style={{ borderTop:"1px solid var(--border)", background:"var(--bg-secondary)", padding:"48px 0" }}>
          <div className="container">
            <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:20 }}>
              <span className="badge badge-yellow">⚡ Featured Event</span>
              <span style={{ color:"var(--text-muted)", fontSize:".85rem" }}>Next upcoming event</span>
            </div>
            <div className="featured-banner" onClick={() => navigate(`/events/${Number(featured.id)}`)}>
              {/* Left — gradient panel */}
              <div className="featured-banner-visual">
                <div className="featured-banner-emoji">
                  {["⚡","🎨","💻","🏦"][Number(featured.id) % 4]}
                </div>
                <div className="featured-banner-glow" />
              </div>

              {/* Right — info */}
              <div className="featured-banner-body">
                <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:16 }}>
                  <span className="badge badge-purple">🎟 NFT Ticket</span>
                  {featured.price === BigInt(0)
                    ? <span className="badge badge-green">Free</span>
                    : <span className="badge badge-cyan">{ethers.formatEther(featured.price)} ETH</span>}
                </div>

                <h2 className="featured-banner-title">{featured.name}</h2>

                <div className="featured-banner-meta">
                  <div className="featured-banner-meta-item"><span>📅</span><span>{new Date(featured.date).toLocaleDateString("en-US",{ weekday:"long", year:"numeric", month:"long", day:"numeric" })}</span></div>
                  <div className="featured-banner-meta-item"><span>📍</span><span>{featured.venue}</span></div>
                  {featured.maxSupply > 0 && (
                    <div className="featured-banner-meta-item">
                      <span>🎟</span>
                      <span>{Number(featured.maxSupply) - Number(featured.minted)} / {Number(featured.maxSupply)} spots left</span>
                    </div>
                  )}
                </div>

                {/* Supply progress bar */}
                {featured.maxSupply > 0 && (
                  <div className="supply-bar-wrap">
                    <div className="supply-bar-track">
                      <div
                        className="supply-bar-fill"
                        style={{ width: `${(Number(featured.minted) / Number(featured.maxSupply)) * 100}%` }}
                      />
                    </div>
                    <span className="supply-bar-label">
                      {Math.round((Number(featured.minted) / Number(featured.maxSupply)) * 100)}% sold
                    </span>
                  </div>
                )}

                <div style={{ display:"flex", gap:12, marginTop:24, flexWrap:"wrap" }}>
                  <button
                    className="btn btn-mint btn-lg"
                    onClick={(e) => { e.stopPropagation(); navigate(`/events/${Number(featured.id)}`); }}
                  >
                    ✨ Book Now
                  </button>
                  <button
                    className="btn btn-secondary"
                    onClick={(e) => { e.stopPropagation(); navigate(`/events/${Number(featured.id)}`); }}
                  >
                    View Details
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── All Events ────────────────────────────────────────────────────── */}
      <section className="section">
        <div className="container">
          {/* Section header */}
          <div className="section-header">
            <div>
              <h2 className="section-title">Browse Events</h2>
              <p className="section-subtitle">
                {filtered.length} event{filtered.length !== 1 ? "s" : ""} found
                {search ? ` for "${search}"` : ""}
              </p>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={refetch} disabled={loading}>
              {loading ? <span className="spinner" style={{ width:14, height:14 }} /> : "↻ Refresh"}
            </button>
          </div>

          {/* Search + Sort bar */}
          <div className="filter-bar">
            <div className="search-wrap">
              <span className="search-icon">🔍</span>
              <input
                className="search-input"
                placeholder="Search events by name, venue, or date…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button className="search-clear" onClick={() => setSearch("")}>✕</button>
              )}
            </div>

            <select
              className="sort-select"
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value as SortKey)}
            >
              <option value="date">Sort: Date ↑</option>
              <option value="price-asc">Sort: Price ↑</option>
              <option value="price-desc">Sort: Price ↓</option>
              <option value="spots">Sort: Spots Left</option>
            </select>
          </div>

          {/* Filter tabs */}
          <div className="filter-tabs">
            {TABS.map((t) => (
              <button
                key={t.key}
                className={`filter-tab ${activeTab === t.key ? "active" : ""}`}
                onClick={() => setActiveTab(t.key)}
              >
                {t.label}
                <span className="filter-tab-count">{t.count}</span>
              </button>
            ))}
          </div>

          {/* Error */}
          {error && (
            <div className="alert alert-warning" style={{ marginBottom:24 }}>
              <span>⚠️</span>
              <div>
                <strong>Could not connect to contract.</strong>{" "}
                {error.includes("network") || error.includes("connect")
                  ? "Make sure your Hardhat node is running and the contract address is set in .env."
                  : error}
              </div>
            </div>
          )}

          {/* Loading skeletons */}
          {loading && (
            <div className="events-grid">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="card">
                  <div className="skeleton" style={{ height:200 }} />
                  <div style={{ padding:20, display:"flex", flexDirection:"column", gap:12 }}>
                    <div className="skeleton" style={{ height:20, width:"70%" }} />
                    <div className="skeleton" style={{ height:14, width:"50%" }} />
                    <div className="skeleton" style={{ height:14, width:"60%" }} />
                    <div className="skeleton" style={{ height:40, marginTop:8 }} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Empty */}
          {!loading && !error && filtered.length === 0 && (
            <div className="empty-state">
              <div className="empty-state-icon">{search ? "🔎" : "🎪"}</div>
              <h3>{search ? "No events match your search" : "No Events Yet"}</h3>
              <p>
                {search
                  ? <>Try clearing the search or switching tabs.</>
                  : <>Deploy the smart contract and seed events to see them here.</>}
              </p>
              {search && (
                <button className="btn btn-secondary" style={{ marginTop:16 }} onClick={() => setSearch("")}>
                  Clear Search
                </button>
              )}
            </div>
          )}

          {/* Event grid */}
          {!loading && filtered.length > 0 && (
            <div className="events-grid">
              {filtered.map((ev) => (
                <EventCard key={Number(ev.id)} event={ev} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── How it works ──────────────────────────────────────────────────── */}
      <section className="section" style={{ borderTop:"1px solid var(--border)" }}>
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">How It Works</h2>
              <p className="section-subtitle">Three steps to your verified NFT ticket.</p>
            </div>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))", gap:24 }}>
            {[
              { step:"01", icon:"🦊", title:"Connect Wallet",   desc:"Link your MetaMask wallet. Your address is your identity — no password needed." },
              { step:"02", icon:"🎟", title:"Mint Your Ticket", desc:"Choose an event, pay the ticket price, and mint a unique NFT directly to your wallet." },
              { step:"03", icon:"✅", title:"Verify & Attend",  desc:"Organizers scan the QR or verify your wallet on-chain. Fraud is impossible." },
            ].map((s) => (
              <div key={s.step} className="card" style={{ padding:28 }}>
                <div style={{ fontSize:"2.5rem", marginBottom:12 }}>{s.icon}</div>
                <div style={{ fontSize:".7rem", color:"var(--purple-light)", fontWeight:700, letterSpacing:".1em", textTransform:"uppercase", marginBottom:8 }}>Step {s.step}</div>
                <h3 style={{ fontSize:"1.1rem", marginBottom:8 }}>{s.title}</h3>
                <p style={{ color:"var(--text-secondary)", fontSize:".9rem", lineHeight:1.6 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
