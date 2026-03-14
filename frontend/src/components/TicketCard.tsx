import React from "react";
import { TicketData } from "../hooks/useContract";
import { shortenAddress } from "../lib/wallet";

const EMOJIS: Record<number, string> = { 0:"⚡", 1:"🎨", 2:"💻", 3:"🏦" };

export default function TicketCard({ ticket }: { ticket: TicketData }) {
  const { tokenId, eventId, owner, event } = ticket;
  const emoji = EMOJIS[Number(eventId)] ?? "🎟";

  return (
    <article className="ticket-card">
      <div className="ticket-card-shine" />

      <div className="ticket-header">
        <span style={{ position:"relative", zIndex:1 }}>{emoji}</span>
      </div>

      <div className="ticket-perforations">
        <div className="dashes" />
      </div>

      <div className="ticket-body">
        <div className="ticket-id">🎟 Token #{Number(tokenId).toString().padStart(4,"0")}</div>

        <h3 className="ticket-event-name">{event?.name ?? `Event #${eventId}`}</h3>

        <div className="ticket-details">
          {event && (
            <>
              <div className="ticket-detail-row">
                <span>📅</span>
                <span>{new Date(event.date).toLocaleDateString("en-US",{ year:"numeric", month:"short", day:"numeric" })}</span>
              </div>
              <div className="ticket-detail-row"><span>📍</span><span>{event.venue}</span></div>
            </>
          )}
          <div className="ticket-detail-row">
            <span>👤</span>
            <span style={{ fontFamily:"monospace", fontSize:".8rem" }}>{shortenAddress(owner)}</span>
          </div>
        </div>

        <div className="ticket-footer">
          <span className="badge badge-green">✓ Verified NFT</span>
          <span className="badge badge-purple">#{Number(tokenId)}</span>
        </div>
      </div>
    </article>
  );
}
