// backend/alert.js
const twilio = require('twilio');
require('dotenv').config();

const SID = process.env.TWILIO_ACCOUNT_SID;
const TOKEN = process.env.TWILIO_AUTH_TOKEN;
const FROM = process.env.TWILIO_FROM; // e.g., 'whatsapp:+14155238886'
const TO = process.env.ALERT_TO;      // e.g., 'whatsapp:+91XXXXXXXXXX'

let client = null;
if (SID && TOKEN) client = twilio(SID, TOKEN);

async function sendWhatsAppAlert(vital) {
  if (!client) {
    console.warn('Twilio not configured; skipping WhatsApp alert.');
    return false;
  }
  const msg = `🚨 *Patient ${vital.patientId}* — Abnormal reading detected\n` +
              `❤️ HeartRate: ${vital.heartRate} bpm\n` +
              `🫁 SpO₂: ${vital.spo2}%\n` +
              `🌡 Temp: ${vital.temperature}°C\n` +
              `⏱ ${new Date(vital.timestamp).toLocaleString()}`;

  try {
    await client.messages.create({
      from: FROM,
      to: TO,
      body: msg
    });
    console.log('✅ WhatsApp alert sent for', vital.patientId);
    return true;
  } catch (err) {
    console.error('Twilio send failed:', err.message || err);
    return false;
  }
}

module.exports = { sendWhatsAppAlert };
