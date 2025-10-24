const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const waitPort = require("wait-port");
const { storeOnChain } = require("./blockchain");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Wait for local blockchain (port 8545)
(async () => {
  const params = { host: "127.0.0.1", port: 8545, timeout: 60000 };
  console.log("⏳ Waiting for Hardhat node...");
  const open = await waitPort(params);
  if (open) {
    console.log("✅ Connected to Hardhat node!");
    startServer();
  } else {
    console.error("❌ Hardhat node not reachable!");
    process.exit(1);
  }
})();

function startServer() {
  app.post("/api/vitals", async (req, res) => {
    const vital = req.body;
    console.log("📥 Received vital:", vital);
    const txHash = await storeOnChain(vital);
    res.json({ status: txHash ? "stored" : "failed", txHash });
  });

  app.listen(3000, () => console.log("🚀 Backend running on http://localhost:3000"));
}
