const fs = require("fs");
const path = require("path");

const file = path.join(__dirname, "logs.json");

const db = {
  data: null,
  write() {
    try {
      fs.writeFileSync(file, JSON.stringify(this.data, null, 2), "utf8");
    } catch (e) {
      console.error("Failed to write DB file:", e.message);
      throw e;
    }
  }
};

async function initDB() {
  try {
    if (!fs.existsSync(file)) {
      const initial = { vitals: [] };
      fs.writeFileSync(file, JSON.stringify(initial, null, 2), "utf8");
      db.data = initial;
    } else {
      const raw = fs.readFileSync(file, "utf8");
      db.data = JSON.parse(raw || "{}");
      db.data.vitals = db.data.vitals || [];
    }
  } catch (err) {
    console.error("initDB error:", err.message);
    throw err;
  }
}

module.exports = { db, initDB };
