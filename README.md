# TicketChain — Web3 NFT Event Ticketing Platform

<div align="center">

**Mint · Own · Verify**

A fully decentralized event ticketing platform where tickets are minted as ERC-721 NFTs on Ethereum, metadata stored on IPFS, and ownership verified on-chain.

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite)](https://vitejs.dev)
[![Solidity](https://img.shields.io/badge/Solidity-0.8.20-363636?logo=solidity)](https://docs.soliditylang.org)
[![Hardhat](https://img.shields.io/badge/Hardhat-2-yellow)](https://hardhat.org)
[![Ethers.js](https://img.shields.io/badge/Ethers.js-v6-blue)](https://docs.ethers.org/v6)
[![IPFS](https://img.shields.io/badge/IPFS-Pinata-65C2CB)](https://pinata.cloud)

</div>

---

## 📁 Project Structure

```
INNOVAT3/
├── contracts/                     # Hardhat smart contract project
│   ├── contracts/
│   │   └── EventTicket.sol        # ERC-721 NFT ticket contract
│   ├── scripts/
│   │   └── deploy.js              # Deployment + event seeding script
│   ├── test/
│   │   └── EventTicket.test.js    # Full Hardhat/Chai test suite
│   ├── hardhat.config.js
│   └── .env.example
│
└── frontend/                      # Vite + React 18 app
    └── src/
        ├── App.tsx                 # Router + providers
        ├── index.css               # Dark glassmorphism design system
        ├── context/
        │   └── WalletContext.tsx   # MetaMask global state
        ├── hooks/
        │   └── useContract.ts      # useEvents / useMintTicket / useMyTickets / useVerifyTicket
        ├── lib/
        │   ├── contract.ts         # ABI + contract address
        │   ├── ipfs.ts             # Pinata upload helpers
        │   └── wallet.ts           # MetaMask + ethers.js helpers
        ├── components/
        │   ├── Navbar.tsx          # Fixed nav with mobile hamburger drawer
        │   ├── Footer.tsx          # Site footer
        │   ├── EventCard.tsx       # Event listing card
        │   └── TicketCard.tsx      # NFT ticket card (physical style)
        └── pages/
            ├── Home.tsx            # Hero + featured event + search + events grid
            ├── BuyTicket.tsx       # Event detail + NFT mint sidebar
            ├── MyTickets.tsx       # Wallet-gated ticket collection
            ├── Verify.tsx          # On-chain ticket verification
            └── NotFound.tsx        # 404 page
```

---

## ✨ Features

| Feature | Details |
|---|---|
| **Wallet Auth** | MetaMask connect/disconnect, session restore, account change listener |
| **NFT Minting** | ERC-721 tickets with IPFS metadata (event name, date, venue, holder) |
| **Event Listing** | On-chain events with search, filter tabs (All/Upcoming/Free/Today), sort |
| **Featured Banner** | Next upcoming event highlighted with Book Now CTA |
| **Supply Bar** | Real-time ticket availability progress bar with colour-coded scarcity |
| **My Tickets** | Wallet-gated page showing all owned NFT tickets as stylized cards |
| **Verification** | On-chain check: paste wallet + token ID to confirm ownership instantly |
| **IPFS Storage** | Ticket metadata pinned to IPFS via Pinata (fallback for local dev) |
| **Responsive** | Mobile hamburger nav drawer, responsive grid layouts |

---

## 🚀 Quick Start (Local Dev)

### Prerequisites
- Node.js ≥ 18
- [MetaMask](https://metamask.io) browser extension

### 1. Clone & Install

```bash
# Install contract dependencies
cd contracts
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Start Local Blockchain

```bash
cd contracts
npx hardhat node
```

> Hardhat prints 20 pre-funded test accounts. Keep this terminal open.

### 3. Deploy Contract

```bash
# In a new terminal
cd contracts
npx hardhat run scripts/deploy.js --network localhost
```

Copy the printed contract address (e.g. `0x5FbDB2315...`)

### 4. Configure Frontend

```bash
# frontend/.env.local
VITE_CONTRACT_ADDRESS=0x<paste_address_here>
VITE_PINATA_API_KEY=your_key        # Optional — uses placeholder URI without it
VITE_PINATA_SECRET_KEY=your_secret
```

### 5. Start Frontend

```bash
cd frontend
npm run dev
# → http://localhost:5173
```

### 6. MetaMask Setup

1. Open MetaMask → Add Network
2. Network Name: `Hardhat Local`
3. RPC URL: `http://127.0.0.1:8545`
4. Chain ID: `31337`
5. Import Account #0's private key from `npx hardhat node` output

---

## 🧪 Smart Contract Tests

```bash
cd contracts
npx hardhat test
```

Test coverage:
- ✅ Contract deployment & ownership
- ✅ Event creation (owner-only)
- ✅ Ticket minting with correct payment
- ✅ Excess payment refund
- ✅ maxSupply enforcement (sold out)
- ✅ Event active/inactive gate
- ✅ `verifyTicket()` owner check
- ✅ `ticketsOfOwner()` index
- ✅ Owner withdrawal

---

## 🌐 Testnet Deployment (Sepolia)

1. Get test ETH from [Sepolia Faucet](https://sepoliafaucet.com)
2. Create `.env` in `contracts/`:

```
PRIVATE_KEY=your_wallet_private_key
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_KEY
```

3. Deploy:

```bash
npx hardhat run scripts/deploy.js --network sepolia
```

4. Update `frontend/.env.local`:

```
VITE_CONTRACT_ADDRESS=0x<sepolia_address>
VITE_CHAIN_ID=11155111
```

---

## 🎯 Demo Flow

```
1. Click "Connect MetaMask" → wallet linked
2. Home shows 4 events fetched live from blockchain
3. Filter tabs: All / Upcoming / Free / Today
4. Search by event name or venue
5. Click any event → Buy Ticket page
6. Click "Mint for X ETH" → MetaMask popup → confirm
7. Success overlay shows Token ID
8. "My Tickets" → NFT ticket cards appear
9. "Verify" → enter wallet + token ID → ✅ Verified on-chain
```

---

## 🔧 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite + TypeScript |
| Routing | React Router DOM v6 |
| Blockchain | Ethers.js v6 |
| Styling | Vanilla CSS (dark glassmorphism) |
| Smart Contract | Solidity 0.8.20 + OpenZeppelin |
| Dev Chain | Hardhat |
| IPFS | Pinata REST API |
| Wallet | MetaMask (EIP-1193) |

---

## 📄 License

MIT — build freely, mint responsibly.
