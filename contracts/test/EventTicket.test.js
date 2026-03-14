const { expect } = require("chai");
const { ethers }  = require("hardhat");

describe("EventTicket", function () {
  let contract;
  let owner;
  let buyer;
  let other;

  const EVENT = {
    name:      "Test Concert",
    date:      "2026-08-01",
    venue:     "Madison Square Garden",
    imageURI:  "ipfs://QmTest/image.png",
    price:     ethers.parseEther("0.01"),
    maxSupply: 5,
  };

  beforeEach(async function () {
    [owner, buyer, other] = await ethers.getSigners();
    const Factory = await ethers.getContractFactory("EventTicket");
    contract = await Factory.deploy();
    await contract.waitForDeployment();
  });

  // ─────────────────────────────────────────────────────────────────────────
  describe("Deployment", function () {
    it("should set the correct owner", async function () {
      expect(await contract.owner()).to.equal(owner.address);
    });

    it("should start with zero events", async function () {
      expect(await contract.eventCount()).to.equal(0);
    });
  });

  // ─────────────────────────────────────────────────────────────────────────
  describe("addEvent", function () {
    it("owner can add an event", async function () {
      await contract.addEvent(
        EVENT.name, EVENT.date, EVENT.venue, EVENT.imageURI,
        EVENT.price, EVENT.maxSupply
      );
      expect(await contract.eventCount()).to.equal(1);
      const ev = await contract.events(0);
      expect(ev.name).to.equal(EVENT.name);
      expect(ev.price).to.equal(EVENT.price);
      expect(ev.active).to.equal(true);
    });

    it("non-owner cannot add an event", async function () {
      await expect(
        contract.connect(buyer).addEvent(
          EVENT.name, EVENT.date, EVENT.venue, EVENT.imageURI,
          EVENT.price, EVENT.maxSupply
        )
      ).to.be.reverted;
    });
  });

  // ─────────────────────────────────────────────────────────────────────────
  describe("mintTicket", function () {
    beforeEach(async function () {
      await contract.addEvent(
        EVENT.name, EVENT.date, EVENT.venue, EVENT.imageURI,
        EVENT.price, EVENT.maxSupply
      );
    });

    it("buyer can mint a ticket with correct payment", async function () {
      const metaURI = "ipfs://QmMeta/0.json";
      await contract.connect(buyer).mintTicket(0, metaURI, { value: EVENT.price });
      expect(await contract.totalMinted()).to.equal(1);
      expect(await contract.ownerOf(0)).to.equal(buyer.address);
    });

    it("emits TicketMinted event", async function () {
      await expect(
        contract.connect(buyer).mintTicket(0, "ipfs://QmMeta/0.json", { value: EVENT.price })
      )
        .to.emit(contract, "TicketMinted")
        .withArgs(0, 0, buyer.address);
    });

    it("reverts with insufficient payment", async function () {
      await expect(
        contract.connect(buyer).mintTicket(0, "ipfs://QmMeta/0.json", {
          value: ethers.parseEther("0.001"),
        })
      ).to.be.revertedWith("Insufficient payment");
    });

    it("refunds excess payment", async function () {
      const overpay = ethers.parseEther("0.05");
      const before  = await ethers.provider.getBalance(buyer.address);
      const tx      = await contract.connect(buyer).mintTicket(0, "ipfs://QmMeta/0.json", {
        value: overpay,
      });
      const receipt = await tx.wait();
      const gasUsed = receipt.gasUsed * tx.gasPrice;
      const after   = await ethers.provider.getBalance(buyer.address);
      // buyer paid price + gas (not the full overpay)
      const spent = before - after;
      expect(spent).to.be.lessThan(overpay);
    });

    it("respects maxSupply", async function () {
      for (let i = 0; i < EVENT.maxSupply; i++) {
        await contract.connect(buyer).mintTicket(0, `ipfs://QmMeta/${i}.json`, {
          value: EVENT.price,
        });
      }
      await expect(
        contract.connect(buyer).mintTicket(0, "ipfs://QmMeta/excess.json", {
          value: EVENT.price,
        })
      ).to.be.revertedWith("Sold out");
    });

    it("reverts when event is inactive", async function () {
      await contract.setEventActive(0, false);
      await expect(
        contract.connect(buyer).mintTicket(0, "ipfs://QmMeta/0.json", { value: EVENT.price })
      ).to.be.revertedWith("Event is not active");
    });
  });

  // ─────────────────────────────────────────────────────────────────────────
  describe("verifyTicket", function () {
    beforeEach(async function () {
      await contract.addEvent(
        EVENT.name, EVENT.date, EVENT.venue, EVENT.imageURI,
        EVENT.price, EVENT.maxSupply
      );
      await contract.connect(buyer).mintTicket(0, "ipfs://QmMeta/0.json", { value: EVENT.price });
    });

    it("returns true for the actual owner", async function () {
      const [isOwner, info] = await contract.verifyTicket(buyer.address, 0);
      expect(isOwner).to.equal(true);
      expect(info.eventId).to.equal(0);
      expect(info.owner).to.equal(buyer.address);
    });

    it("returns false for a non-owner", async function () {
      const [isOwner] = await contract.verifyTicket(other.address, 0);
      expect(isOwner).to.equal(false);
    });
  });

  // ─────────────────────────────────────────────────────────────────────────
  describe("ticketsOfOwner", function () {
    it("returns all minted tokens for a wallet", async function () {
      await contract.addEvent(
        EVENT.name, EVENT.date, EVENT.venue, EVENT.imageURI,
        EVENT.price, EVENT.maxSupply
      );
      await contract.connect(buyer).mintTicket(0, "ipfs://0.json", { value: EVENT.price });
      await contract.connect(buyer).mintTicket(0, "ipfs://1.json", { value: EVENT.price });
      const tickets = await contract.ticketsOfOwner(buyer.address);
      expect(tickets.length).to.equal(2);
    });
  });

  // ─────────────────────────────────────────────────────────────────────────
  describe("withdraw", function () {
    it("owner can withdraw contract balance", async function () {
      await contract.addEvent(
        EVENT.name, EVENT.date, EVENT.venue, EVENT.imageURI,
        EVENT.price, EVENT.maxSupply
      );
      await contract.connect(buyer).mintTicket(0, "ipfs://0.json", { value: EVENT.price });

      const before = await ethers.provider.getBalance(owner.address);
      await contract.withdraw();
      const after = await ethers.provider.getBalance(owner.address);
      expect(after).to.be.greaterThan(before);
    });

    it("non-owner cannot withdraw", async function () {
      await expect(contract.connect(buyer).withdraw()).to.be.reverted;
    });
  });
});
