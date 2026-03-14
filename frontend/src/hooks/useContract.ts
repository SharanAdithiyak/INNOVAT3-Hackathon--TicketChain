import { useState, useEffect, useCallback } from "react";
import { ethers } from "ethers";
import { getReadContract, getWriteContract } from "../lib/wallet";
import { uploadMetadata } from "../lib/ipfs";

// ── Types ─────────────────────────────────────────────────────────────────────

export interface EventData {
  id:        bigint;
  name:      string;
  date:      string;
  venue:     string;
  imageURI:  string;
  price:     bigint;
  maxSupply: bigint;
  minted:    bigint;
  active:    boolean;
}

export interface TicketData {
  tokenId:  bigint;
  eventId:  bigint;
  tokenURI: string;
  owner:    string;
  event?:   EventData;
}

// ── useEvents ─────────────────────────────────────────────────────────────────

export function useEvents() {
  const [events,  setEvents]  = useState<EventData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const contract = await getReadContract();
      const raw: EventData[] = await contract.getAllEvents();
      setEvents(
        raw.map((ev) => ({
          id:        ev.id,
          name:      ev.name,
          date:      ev.date,
          venue:     ev.venue,
          imageURI:  ev.imageURI,
          price:     ev.price,
          maxSupply: ev.maxSupply,
          minted:    ev.minted,
          active:    ev.active,
        }))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load events");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchEvents(); }, [fetchEvents]);
  return { events, loading, error, refetch: fetchEvents };
}

// ── useMintTicket ─────────────────────────────────────────────────────────────

export function useMintTicket() {
  const [minting, setMinting] = useState(false);
  const [txHash,  setTxHash]  = useState<string | null>(null);
  const [tokenId, setTokenId] = useState<number | null>(null);
  const [error,   setError]   = useState<string | null>(null);

  const mint = useCallback(async (event: EventData, buyerAddress: string) => {
    setMinting(true);
    setError(null);
    setTxHash(null);
    setTokenId(null);

    try {
      // 1. Build & upload metadata
      const metadata = {
        name:        `${event.name} – Ticket`,
        description: `NFT ticket for ${event.name} on ${event.date} at ${event.venue}`,
        image:       event.imageURI,
        attributes: [
          { trait_type: "Event",     value: event.name },
          { trait_type: "Date",      value: event.date },
          { trait_type: "Venue",     value: event.venue },
          { trait_type: "Event ID",  value: Number(event.id) },
          { trait_type: "Holder",    value: buyerAddress },
          { trait_type: "Minted At", value: new Date().toISOString() },
        ],
      };
      const metaURI = await uploadMetadata(metadata);

      // 2. Call contract
      const contract = await getWriteContract();
      const tx = await contract.mintTicket(event.id, metaURI, { value: event.price });
      setTxHash(tx.hash);
      const receipt = await tx.wait();

      // 3. Parse TicketMinted log for tokenId
      const iface = new ethers.Interface([
        "event TicketMinted(uint256 indexed tokenId, uint256 indexed eventId, address indexed buyer)",
      ]);
      let mintedTokenId: number | null = null;
      for (const log of receipt.logs) {
        try {
          const parsed = iface.parseLog(log);
          if (parsed?.name === "TicketMinted") {
            mintedTokenId = Number(parsed.args[0]);
          }
        } catch { /* not our event */ }
      }
      setTokenId(mintedTokenId);
      return mintedTokenId;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Minting failed");
      return null;
    } finally {
      setMinting(false);
    }
  }, []);

  return { mint, minting, txHash, tokenId, error };
}

// ── useMyTickets ──────────────────────────────────────────────────────────────

export function useMyTickets(address: string | null) {
  const [tickets, setTickets] = useState<TicketData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState<string | null>(null);

  const fetchTickets = useCallback(async () => {
    if (!address) return;
    setLoading(true);
    setError(null);
    try {
      const contract  = await getReadContract();
      const tokenIds: bigint[] = await contract.ticketsOfOwner(address);
      const allEvents: EventData[] = await contract.getAllEvents();
      const eventsMap = Object.fromEntries(allEvents.map((e) => [Number(e.id), e]));

      const valid: TicketData[] = [];
      for (const tid of tokenIds) {
        try {
          const owner = await contract.ownerOf(tid);
          if (owner.toLowerCase() !== address.toLowerCase()) continue;
          const uri     = await contract.tokenURI(tid);
          const eventId = await contract.tokenEventId(tid);
          valid.push({ tokenId: tid, eventId, tokenURI: uri, owner, event: eventsMap[Number(eventId)] });
        } catch { /* burned / transferred */ }
      }
      setTickets(valid);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load tickets");
    } finally {
      setLoading(false);
    }
  }, [address]);

  useEffect(() => { fetchTickets(); }, [fetchTickets]);
  return { tickets, loading, error, refetch: fetchTickets };
}

// ── useVerifyTicket ───────────────────────────────────────────────────────────

export function useVerifyTicket() {
  const [result,  setResult]  = useState<{ isOwner: boolean; info: TicketData; event?: EventData } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState<string | null>(null);

  const verify = useCallback(async (wallet: string, tokenId: number) => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const contract  = await getReadContract();
      const [isOwner, info] = await contract.verifyTicket(wallet, tokenId);
      const allEvents: EventData[] = await contract.getAllEvents();
      const ev = allEvents[Number(info.eventId)];
      setResult({
        isOwner,
        info: { tokenId: info.tokenId, eventId: info.eventId, tokenURI: info.tokenURI, owner: info.owner, event: ev },
        event: ev,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed");
    } finally {
      setLoading(false);
    }
  }, []);

  return { verify, result, loading, error };
}
