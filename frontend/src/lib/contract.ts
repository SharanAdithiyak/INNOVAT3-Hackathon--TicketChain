// ABI for EventTicket.sol — keep in sync with compiled artifact
export const EVENT_TICKET_ABI = [
  // ── Read ──────────────────────────────────────────────────────────────────
  "function eventCount() view returns (uint256)",
  "function totalMinted() view returns (uint256)",
  "function getAllEvents() view returns (tuple(uint256 id, string name, string date, string venue, string imageURI, uint256 price, uint256 maxSupply, uint256 minted, bool active)[])",
  "function events(uint256) view returns (uint256 id, string name, string date, string venue, string imageURI, uint256 price, uint256 maxSupply, uint256 minted, bool active)",
  "function ownerOf(uint256 tokenId) view returns (address)",
  "function tokenURI(uint256 tokenId) view returns (string)",
  "function tokenEventId(uint256 tokenId) view returns (uint256)",
  "function ticketsOfOwner(address wallet) view returns (uint256[])",
  "function ticketsOfEvent(uint256 eventId) view returns (uint256[])",
  "function verifyTicket(address wallet, uint256 tokenId) view returns (bool isOwner, tuple(uint256 tokenId, uint256 eventId, address owner, string tokenURI) info)",
  "function balanceOf(address owner) view returns (uint256)",
  // ── Write ─────────────────────────────────────────────────────────────────
  "function mintTicket(uint256 eventId, string metadataURI) payable returns (uint256)",
  "function addEvent(string name, string date, string venue, string imageURI, uint256 price, uint256 maxSupply) returns (uint256)",
  "function setEventActive(uint256 eventId, bool active)",
  "function withdraw()",
  // ── Events ────────────────────────────────────────────────────────────────
  "event EventCreated(uint256 indexed eventId, string name, uint256 price, uint256 maxSupply)",
  "event TicketMinted(uint256 indexed tokenId, uint256 indexed eventId, address indexed buyer)",
];

export const CONTRACT_ADDRESS: string =
  import.meta.env.VITE_CONTRACT_ADDRESS || "";
