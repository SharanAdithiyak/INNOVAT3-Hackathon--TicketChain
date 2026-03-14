import React from "react";
import { useNavigate } from "react-router-dom";
import { ethers } from "ethers";
import { EventData } from "../hooks/useContract";

interface Props { event: EventData }

const EMOJIS: Record<number, string> = { 0:"⚡", 1:"🎨", 2:"💻", 3:"🏦" };
const CATEGORIES: Record<number, string> = { 0:"Conference", 1:"Expo", 2:"Hackathon", 3:"Finance" };

function supplyPct(ev: EventData): number {
  if (ev.maxSupply === BigInt(0)) return 0;
  return Math.round((Number(ev.minted) / Number(ev.maxSupply)) * 100);
}

export default function EventCard({ event }: Props) {
  const navigate      = useNavigate();
  const isFree        = event.price === BigInt(0);
  const isSoldOut     = event.maxSupply > BigInt(0) && event.minted >= event.maxSupply;
  const isPlaceholder = event.imageURI.includes("Placeholder") || event.imageURI.includes("LocalDev");
  const emoji         = EMOJIS[Number(event.id) % 4] ?? "🎟";
  const category      = CATEGORIES[Number(event.id) % 4] ?? "Event";
  const remaining     = event.maxSupply > BigInt(0) ? Number(event.maxSupply) - Number(event.minted) : null;
  const pct           = supplyPct(event);
  const isAlmostGone  = remaining !== null && remaining <= 10 && !isSoldOut;
  const isBookable    = event.active && !isSoldOut;

  const handleClick = () => {
    if (isBookable) navigate(`/events/${Number(event.id)}`);
  };

  return (
    <article
      className={`card event-card ${!isBookable ? "event-card--disabled" : ""}`}
      onClick={handleClick}
    >
      {/* ── Image / emoji header ─────────────────────────────────────── */}
      <div className="event-card-image">
        {isPlaceholder
          ? <div className="event-card-image-placeholder">{emoji}</div>
          : <img src={event.imageURI} alt={event.name} loading="lazy" />
        }

        {/* Overlay badges */}
        <div className="event-card-badges">
          <span className="badge badge-purple">{category}</span>
          {isSoldOut   && <span className="badge badge-red">Sold Out</span>}
          {!isSoldOut && isFree && <span className="badge badge-green">🎁 Free</span>}
          {isAlmostGone && <span className="badge badge-yellow">🔥 Almost Gone</span>}
          {!event.active && <span className="badge badge-red">Cancelled</span>}
        </div>
      </div>

      {/* ── Card body ────────────────────────────────────────────────── */}
      <div className="event-card-body">
        <h3 className="event-card-title" title={event.name}>{event.name}</h3>

        <div className="event-card-meta">
          <div className="event-card-meta-item">
            <span>📅</span>
            <span>
              {new Date(event.date + "T00:00:00").toLocaleDateString("en-US",{
                weekday: "short", year: "numeric", month: "short", day: "numeric",
              })}
            </span>
          </div>
          <div className="event-card-meta-item">
            <span>📍</span>
            <span style={{ overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
              {event.venue}
            </span>
          </div>
        </div>

        {/* Supply progress bar */}
        {event.maxSupply > BigInt(0) && (
          <div className="supply-bar-wrap">
            <div className="supply-bar-track">
              <div
                className={`supply-bar-fill ${pct >= 90 ? "supply-bar-fill--danger" : pct >= 60 ? "supply-bar-fill--warn" : ""}`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="supply-bar-label">
              {remaining} spot{remaining !== 1 ? "s" : ""} left
            </span>
          </div>
        )}

        {/* ── Footer ────────────────────────────────────────────────── */}
        <div className="event-card-footer">
          <div>
            <div className={`event-price ${isFree ? "event-price-free" : ""}`}>
              {isFree ? "FREE" : `${ethers.formatEther(event.price)} ETH`}
            </div>
            {Number(event.minted) > 0 && (
              <div className="event-supply">{Number(event.minted)} minted</div>
            )}
          </div>

          {isBookable ? (
            <button
              className="btn btn-mint btn-sm event-book-btn"
              onClick={(e) => { e.stopPropagation(); navigate(`/events/${Number(event.id)}`); }}
            >
              🎟 Book Now
            </button>
          ) : (
            <span className="btn btn-secondary btn-sm" style={{ opacity:.5, cursor:"default" }}>
              {isSoldOut ? "Sold Out" : "Cancelled"}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
