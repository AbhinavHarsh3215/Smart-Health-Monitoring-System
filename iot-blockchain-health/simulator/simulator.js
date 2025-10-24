const fetch = require("node-fetch");

const BACKEND_URL = "http://localhost:3000/api/vitals"; // or 4000 if you changed the port

function generateFakeVitals() {
  const patients = ["PAT_A", "PAT_B", "PAT_C"];
  const patientId = patients[Math.floor(Math.random() * patients.length)];

  return {
    patientId,
    heartRate: Math.floor(60 + Math.random() * 60), // 60–120 bpm
    spo2: Math.floor(90 + Math.random() * 10), // 90–100%
    temperature: (36 + Math.random() * 3).toFixed(1), // 36–39 °C
    timestamp: new Date().toISOString(),
  };
}

async function sendVitals() {
  const vital = generateFakeVitals();
  try {
    const res = await fetch(BACKEND_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(vital),
    });
    const data = await res.json();
    console.log("Sent", vital, "-->", data);
  } catch (err) {
    console.error("❌ Failed to send vital:", err.message);
  }
}

setInterval(sendVitals, 5000); // send every 5 seconds
