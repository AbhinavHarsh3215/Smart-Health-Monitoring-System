const { ethers } = require("ethers");
const fs = require("fs");
const path = require("path");

// ✅ Path to contract ABI and address
const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
const CONTRACT_ABI_PATH = path.join(__dirname, "../contract/artifacts/contracts/VitalRecords.sol/VitalRecords.json");

// Initialize provider and contract
let contract;

async function init() {
  const provider = new ethers.providers.JsonRpcProvider("http://127.0.0.1:8545");
  const signer = await provider.getSigner(0);
  const abi = JSON.parse(fs.readFileSync(CONTRACT_ABI_PATH, "utf8")).abi;

  contract = new ethers.Contract(CONTRACT_ADDRESS, abi, signer);
  console.log("✅ Blockchain connected at:", CONTRACT_ADDRESS);
}

// Call the initializer
init().catch((err) => {
  console.error("❌ Blockchain init failed:", err.message);
});

async function storeOnChain(vital) {
  try {
    if (!contract) {
      console.error("⚠️ Contract not initialized yet!");
      return null;
    }

    // Convert temperature to integer by multiplying by 10
    const tempInt = Math.round(parseFloat(vital.temperature) * 10);

    const tx = await contract.storeVital(
      vital.patientId,
      parseInt(vital.heartRate),
      parseInt(vital.spo2),
      tempInt
    );

    const receipt = await tx.wait();
    console.log("✅ Stored on chain:", receipt.transactionHash);
    return receipt.transactionHash;
  } catch (err) {
    console.error("❌ Blockchain write failed:", err.message);
    return null;
  }
}


module.exports = { storeOnChain };
