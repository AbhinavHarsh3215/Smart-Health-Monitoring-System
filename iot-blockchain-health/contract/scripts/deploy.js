async function main() {
  const VitalRecords = await ethers.getContractFactory("VitalRecords");
  const vitalRecords = await VitalRecords.deploy();

  // Ethers v6 style
  await vitalRecords.waitForDeployment();

  console.log("✅ Contract deployed to:", await vitalRecords.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});


// to run we need to 
// npx hardhat compile
// npx hardhat node
// npx hardhat run scripts/deploy.js --network localhost