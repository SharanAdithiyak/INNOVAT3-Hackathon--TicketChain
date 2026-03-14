// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";


/**
 * @title EventTicket
 * @notice ERC-721 NFT smart contract for event ticketing.
 *         Each minted token represents a unique, non-duplicable ticket.
 * @dev    Inherits OpenZeppelin ERC721URIStorage, Ownable.
 */
contract EventTicket is ERC721URIStorage, Ownable {

    // ─────────────────────────────────────────────────────────────────────────
    //  State
    // ─────────────────────────────────────────────────────────────────────────

    uint256 private _nextTokenId;   // auto-increments from 0
    uint256 private _nextEventId;   // auto-increments from 0

    struct Event {
        uint256 id;
        string  name;
        string  date;        // ISO-8601 string  e.g. "2026-06-15"
        string  venue;
        string  imageURI;    // ipfs://...  cover image
        uint256 price;       // in wei
        uint256 maxSupply;   // 0 = unlimited
        uint256 minted;
        bool    active;
    }

    struct TicketInfo {
        uint256 tokenId;
        uint256 eventId;
        address owner;
        string  tokenURI;
    }

    // eventId → Event
    mapping(uint256 => Event) public events;

    // tokenId → eventId
    mapping(uint256 => uint256) public tokenEventId;

    // eventId → list of tokenIds
    mapping(uint256 => uint256[]) private _eventTokens;

    // wallet → list of tokenIds  (convenience index for "my tickets")
    mapping(address => uint256[]) private _walletTokens;

    // ─────────────────────────────────────────────────────────────────────────
    //  Events
    // ─────────────────────────────────────────────────────────────────────────

    event EventCreated(uint256 indexed eventId, string name, uint256 price, uint256 maxSupply);
    event TicketMinted(uint256 indexed tokenId, uint256 indexed eventId, address indexed buyer);
    event EventStatusChanged(uint256 indexed eventId, bool active);

    // ─────────────────────────────────────────────────────────────────────────
    //  Constructor
    // ─────────────────────────────────────────────────────────────────────────

    constructor() ERC721("EventTicket", "ETKT") Ownable(msg.sender) {}

    // ─────────────────────────────────────────────────────────────────────────
    //  Owner-only: event management
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * @notice Create a new event. Only contract owner (organiser) can call this.
     * @param name       Display name of the event.
     * @param date       Date string (e.g. "2026-06-15").
     * @param venue      Venue name / location.
     * @param imageURI   IPFS URI of the event cover image.
     * @param price      Ticket price in wei.
     * @param maxSupply  Max tickets (0 = unlimited).
     */
    function addEvent(
        string calldata name,
        string calldata date,
        string calldata venue,
        string calldata imageURI,
        uint256 price,
        uint256 maxSupply
    ) external onlyOwner returns (uint256) {
        uint256 eventId = _nextEventId;
        _nextEventId++;

        events[eventId] = Event({
            id:        eventId,
            name:      name,
            date:      date,
            venue:     venue,
            imageURI:  imageURI,
            price:     price,
            maxSupply: maxSupply,
            minted:    0,
            active:    true
        });

        emit EventCreated(eventId, name, price, maxSupply);
        return eventId;
    }

    /**
     * @notice Toggle the active status of an event (pause / resume sales).
     */
    function setEventActive(uint256 eventId, bool active) external onlyOwner {
        require(eventId < _nextEventId, "Event does not exist");
        events[eventId].active = active;
        emit EventStatusChanged(eventId, active);
    }

    /**
     * @notice Withdraw contract balance to the owner.
     */
    function withdraw() external onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "Nothing to withdraw");
        (bool ok, ) = payable(owner()).call{value: balance}("");
        require(ok, "Transfer failed");
    }

    // ─────────────────────────────────────────────────────────────────────────
    //  Public: ticket minting
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * @notice Mint one NFT ticket for the given event.
     * @param eventId    ID of the event.
     * @param metadataURI IPFS URI pointing to the ticket's JSON metadata.
     */
    function mintTicket(uint256 eventId, string calldata metadataURI)
        external
        payable
        returns (uint256)
    {
        Event storage ev = events[eventId];
        require(ev.active,                           "Event is not active");
        require(msg.value >= ev.price,               "Insufficient payment");
        require(
            ev.maxSupply == 0 || ev.minted < ev.maxSupply,
            "Sold out"
        );

        uint256 tokenId = _nextTokenId;
        _nextTokenId++;

        _safeMint(msg.sender, tokenId);
        _setTokenURI(tokenId, metadataURI);

        ev.minted++;
        tokenEventId[tokenId] = eventId;
        _eventTokens[eventId].push(tokenId);
        _walletTokens[msg.sender].push(tokenId);

        // Refund excess payment
        if (msg.value > ev.price) {
            (bool ok, ) = payable(msg.sender).call{value: msg.value - ev.price}("");
            require(ok, "Refund failed");
        }

        emit TicketMinted(tokenId, eventId, msg.sender);
        return tokenId;
    }

    // ─────────────────────────────────────────────────────────────────────────
    //  View helpers
    // ─────────────────────────────────────────────────────────────────────────

    /** @notice Total number of events created. */
    function eventCount() external view returns (uint256) {
        return _nextEventId;
    }

    /** @notice Total number of tickets minted (all events). */
    function totalMinted() external view returns (uint256) {
        return _nextTokenId;
    }

    /** @notice Get all event IDs and data in a single array. */
    function getAllEvents() external view returns (Event[] memory) {
        uint256 count = _nextEventId;
        Event[] memory all = new Event[](count);
        for (uint256 i = 0; i < count; i++) {
            all[i] = events[i];
        }
        return all;
    }

    /**
     * @notice Verify whether a wallet owns a specific token and return event info.
     * @param wallet   Address to check.
     * @param tokenId  Token ID to verify.
     * @return isOwner    True if wallet owns the token.
     * @return info       Packed ticket info struct.
     */
    function verifyTicket(address wallet, uint256 tokenId)
        external
        view
        returns (bool isOwner, TicketInfo memory info)
    {
        require(_exists(tokenId), "Token does not exist");
        isOwner = (ownerOf(tokenId) == wallet);
        info = TicketInfo({
            tokenId:  tokenId,
            eventId:  tokenEventId[tokenId],
            owner:    ownerOf(tokenId),
            tokenURI: tokenURI(tokenId)
        });
    }

    /**
     * @notice Returns all token IDs owned by a wallet.
     *         NOTE: this uses the indexing array, which may contain stale entries
     *               after transfers. Filter on the client by checking ownerOf(tokenId).
     */
    function ticketsOfOwner(address wallet)
        external
        view
        returns (uint256[] memory)
    {
        return _walletTokens[wallet];
    }

    /**
     * @notice Returns all token IDs for a given event.
     */
    function ticketsOfEvent(uint256 eventId)
        external
        view
        returns (uint256[] memory)
    {
        return _eventTokens[eventId];
    }

    // ─────────────────────────────────────────────────────────────────────────
    //  Internal
    // ─────────────────────────────────────────────────────────────────────────

    function _exists(uint256 tokenId) internal view returns (bool) {
        return _ownerOf(tokenId) != address(0);
    }

    // Required override for ERC721URIStorage
    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721URIStorage)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
