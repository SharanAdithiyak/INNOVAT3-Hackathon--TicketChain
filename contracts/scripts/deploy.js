const hre = require("hardhat");
const { ethers } = require("hardhat");

/**
 * Deployment script for EventTicket.sol
 *
 * Usage:
 *   npx hardhat run scripts/deploy.js --network localhost
 *   npx hardhat run scripts/deploy.js --network sepolia
 */
async function main() {
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  EventTicket – Deployment Script");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

  const [deployer] = await ethers.getSigners();
  console.log(`\nDeployer: ${deployer.address}`);

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log(`Balance:  ${ethers.formatEther(balance)} ETH\n`);

  // ── Deploy ───────────────────────────────────────────────────────────────
  const EventTicket = await ethers.getContractFactory("EventTicket");
  const contract    = await EventTicket.deploy();
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log(`✅ Contract deployed at: ${address}\n`);

  // ── Seed demo events ─────────────────────────────────────────────────────
  console.log("Seeding demo events...");

  const events = [
    {
      name:      "ETH Summit 2026",
      date:      "2026-06-15",
      venue:     "San Francisco Convention Center",
      imageURI:  "ipfs://QmPlaceholder1/eth-summit.png",
      price:     ethers.parseEther("0.01"),
      maxSupply: 500,
    },
    {
      name:      "NFT Expo 2026",
      date:      "2026-07-20",
      venue:     "Miami Beach Convention Center",
      imageURI:  "ipfs://QmPlaceholder2/nft-expo.png",
      price:     ethers.parseEther("0.005"),
      maxSupply: 1000,
    },
    {
      name:      "Web3 Hackathon",
      date:      "2026-08-05",
      venue:     "Online (Discord + Gather)",
      imageURI:  "ipfs://QmPlaceholder3/web3-hackathon.png",
      price:     ethers.parseEther("0"),   // free event
      maxSupply: 200,
    },
    {
      name:      "DeFi Protocol Hub",
      date:      "2026-09-10",
      venue:     "New York Blockchain Week",
      imageURI:  "ipfs://QmPlaceholder4/defi-hub.png",
      price:     ethers.parseEther("0.02"),
      maxSupply: 300,
    },
  ];

  for (const ev of events) {
    const tx = await contract.addEvent(
      ev.name,
      ev.date,
      ev.venue,
      ev.imageURI,
      ev.price,
      ev.maxSupply
    );
    await tx.wait();
    console.log(`   ✔ "${ev.name}" seeded`);
  }

  // ── Summary ──────────────────────────────────────────────────────────────
  console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  DEPLOYMENT COMPLETE");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log(`  Contract: ${address}`);
  console.log(`  Network:  ${hre.network.name}`);
  console.log("\n  ⚡ Add this to frontend/.env.local:");
  console.log(`  VITE_CONTRACT_ADDRESS=${address}`);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
