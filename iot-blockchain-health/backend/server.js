// const express = require("express");
// const bodyParser = require("body-parser");
// const cors = require("cors");
// const waitPort = require("wait-port");
// const { storeOnChain } = require("./blockchain");

// const app = express();
// app.use(cors());
// app.use(bodyParser.json());

// // Wait for local blockchain (port 8545)
// (async () => {
//   const params = { host: "127.0.0.1", port: 8545, timeout: 60000 };
//   console.log("⏳ Waiting for Hardhat node...");
//   const open = await waitPort(params);
//   if (open) {
//     console.log("✅ Connected to Hardhat node!");
//     startServer();
//   } else {
//     console.error("❌ Hardhat node not reachable!");
//     process.exit(1);
//   }
// })();

// function startServer() {
//   app.post("/api/vitals", async (req, res) => {
//     const vital = req.body;
//     console.log("📥 Received vital:", vital);
//     const txHash = await storeOnChain(vital);
//     res.json({ status: txHash ? "stored" : "failed", txHash });
//   });

//   app.listen(3000, () => console.log("🚀 Backend running on http://localhost:3000"));
// }






// backend/server.js
const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const waitPort = require("wait-port");
const path = require("path");
require('dotenv').config();


const { storeOnChain } = require("./blockchain");
const { sendWhatsAppAlert } = require("./alert");

const app = express();
app.use(cors());
app.use(bodyParser.json());

const PORT = process.env.PORT || 3000;
const DASHBOARD_DIR = path.join(__dirname, "../frontend");

// serve dashboard at /dashboard
app.use('/dashboard', express.static(DASHBOARD_DIR));

// simple in-memory DB (persisted to file) — reuse your db.js if you have it
const fs = require("fs");
const LOG_FILE = path.join(__dirname, "logs.json");
let logs = [];
if (fs.existsSync(LOG_FILE)) {
  try { logs = JSON.parse(fs.readFileSync(LOG_FILE, "utf8") || "[]"); } catch(e){ logs = []; }
}

function persist() {
  fs.writeFileSync(LOG_FILE, JSON.stringify(logs, null, 2), "utf8");
}

// alert cooldown map to avoid repeated alerts per patient
const ALERT_COOLDOWN_SECONDS = parseInt(process.env.ALERT_COOLDOWN_SECONDS || "300", 10); // default 5 min
const lastAlert = {}; // patientId => unix_ts

function shouldAlert(patientId) {
  const now = Math.floor(Date.now()/1000);
  if (!lastAlert[patientId] || now - lastAlert[patientId] > ALERT_COOLDOWN_SECONDS) {
    lastAlert[patientId] = now;
    return true;
  }
  return false;
}

// Wait for Hardhat/ganache
(async () => {
  console.log("⏳ Waiting for Hardhat node...");
  const open = await waitPort({ host: "127.0.0.1", port: 8545, timeout: 60000 });
  if (!open) {
    console.error("Hardhat node not available; continuing — chain writes will fail until node is up.");
  } else {
    console.log("✅ Connected to Hardhat node!");
  }
  startServer();
})();

function startServer() {
  app.post("/api/vitals", async (req, res) => {
    const vital = req.body;
    // Normalize types
    vital.heartRate = Number(vital.heartRate);
    vital.spo2 = Number(vital.spo2);
    // store temperature as number (x10 if you choose). Here we store human-friendly decimal in logs
    vital.temperature = (typeof vital.temperature === "string") ? parseFloat(vital.temperature) : Number(vital.temperature);
    vital.timestamp = vital.timestamp || new Date().toISOString();

    // persist locally
    logs.push(vital);
    persist();

    // decide whether critical
    const hrHigh = vital.heartRate > 100;
    const spo2Low = vital.spo2 < 90;
    const tempHigh = vital.temperature >= 38.0;

    let txHash = null;
    if (hrHigh || spo2Low || tempHigh) {
      // try to write on chain
      txHash = await storeOnChain({
        patientId: vital.patientId,
        heartRate: vital.heartRate,
        spo2: vital.spo2,
        // backend.blockchain expects temperature scaled *10 if contract stores int; adjust accordingly
        temperature: Math.round(vital.temperature * 10)
      });
      // if blockchain write succeeded and alert should be sent, send WhatsApp
      if (txHash && shouldAlert(vital.patientId)) {
        await sendWhatsAppAlert(vital);
      }
    }

    res.json({ status: txHash ? "stored" : "failed", txHash: txHash || null });
  });

  app.get("/api/logs", (req, res) => {
    // return last 200 entries, newest last
    res.json(logs.slice(-200));
  });

  app.listen(PORT, () => {
    console.log(`🚀 Backend running on http://localhost:${PORT}`);
    console.log(`🔵 Dashboard available at http://localhost:${PORT}/dashboard`);
  });
}



//always update the blockchain.js file to match the contract deployment address
