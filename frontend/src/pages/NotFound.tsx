import React from "react";
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="notfound-wrap">
          {/* Glowing 404 */}
          <div className="notfound-code">404</div>
          <div className="notfound-icon">🎟</div>
          <h1 style={{ fontSize: "clamp(1.8rem,3vw,2.4rem)", marginBottom: 12 }}>
            Ticket Not Found
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "1rem", maxWidth: 420, margin: "0 auto 36px", lineHeight: 1.7 }}>
            The page you're looking for doesn't exist — or maybe it was transferred
            to another wallet. Let's get you back on track.
          </p>

          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <Link to="/" className="btn btn-primary btn-lg">
              🏠 Back to Events
            </Link>
            <Link to="/verify" className="btn btn-secondary btn-lg">
              🔍 Verify a Ticket
            </Link>
          </div>

          {/* Decorative orbs */}
          <div className="notfound-orb notfound-orb-1" />
          <div className="notfound-orb notfound-orb-2" />
        </div>
      </div>
    </div>
  );
}
