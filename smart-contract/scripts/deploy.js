const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
    console.log("Starting deployment...");

    // Get the deployer account
    const [deployer] = await hre.ethers.getSigners();
    console.log("Deploying contracts with the account:", deployer.address);

    // College wallet (for this example, we use the deployer, but it can be different)
    const collegeWallet = deployer.address;

    // Deploy HostelAllocation
    const HostelAllocation = await hre.ethers.getContractFactory("HostelAllocation");
    const hostel = await HostelAllocation.deploy(collegeWallet);

    await hostel.waitForDeployment();
    const contractAddress = await hostel.getAddress();

    console.log("HostelAllocation deployed to:", contractAddress);
    console.log("College Wallet set to:", collegeWallet);

    // Save deployment info for Backend and Frontend
    saveDeploymentInfo(contractAddress, hostel.interface.formatJson());
}

function saveDeploymentInfo(contractAddress, abi) {
    const deploymentsDir = path.join(__dirname, "..", "deployments");
    if (!fs.existsSync(deploymentsDir)) {
        fs.mkdirSync(deploymentsDir);
    }

    // Save ABI
    fs.writeFileSync(
        path.join(deploymentsDir, "sepolia-abi.json"),
        abi
    );

    // Save Deployment Info
    const info = {
        address: contractAddress,
        network: "sepolia",
        timestamp: new Date().toISOString()
    };

    fs.writeFileSync(
        path.join(deploymentsDir, "sepolia-deployment.json"),
        JSON.stringify(info, null, 2)
    );

    console.log("Deployment artifacts saved to /deployments");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });