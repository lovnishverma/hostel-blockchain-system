const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("HostelAllocation", function () {
    let hostel;
    let owner;
    let student1;
    let student2;
    let collegeWallet;

    beforeEach(async function () {
        [owner, student1, student2, collegeWallet] = await ethers.getSigners();
        const HostelAllocation = await ethers.getContractFactory("HostelAllocation");
        hostel = await HostelAllocation.deploy(collegeWallet.address);
        await hostel.waitForDeployment();
    });

    it("Should set the right college wallet", async function () {
        expect(await hostel.collegeWallet()).to.equal(collegeWallet.address);
    });

    it("Should allow admin to add a room", async function () {
        await hostel.addRoom(ethers.parseEther("0.01"), "A-101", "Single");
        const room = await hostel.getRoom(1);
        expect(room[3]).to.equal("A-101"); // roomNumber
        expect(room[1]).to.equal(ethers.parseEther("0.01")); // fee
    });

    it("Should allow student to allocate a room", async function () {
        // Add room first
        await hostel.addRoom(ethers.parseEther("0.01"), "A-101", "Single");

        // Student allocates
        await hostel.connect(student1).applyForRoom(1, { value: ethers.parseEther("0.01") });

        const allocation = await hostel.getAllocation(student1.address);
        expect(allocation[1]).to.be.true; // hasAllocated
        expect(allocation[0]).to.equal(1); // roomId
    });

    it("Should fail if fee is incorrect", async function () {
        await hostel.addRoom(ethers.parseEther("0.01"), "A-101", "Single");
        await expect(
            hostel.connect(student1).applyForRoom(1, { value: ethers.parseEther("0.001") })
        ).to.be.revertedWith("Incorrect hostel fee amount");
    });
});