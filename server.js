// ===============================================
// 🤖 RoboLabo v4.9 - Cloud IoT Command Center
// Author: Commander Vedaant
// ===============================================
import express from "express";
import path from "path";
import cors from "cors";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use("/assets", express.static(path.join(__dirname, "assets")));

// -----------------------------
// GLOBAL MEMORY STORE
// -----------------------------
let latestCommand = "idle";
let latestSensorData = {};

// -----------------------------
// ROUTES
// -----------------------------
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Status for web dashboard
app.get("/api/status", (req, res) => {
  res.json({
    message: "RoboLabo Command Center Online",
    commander: "Vedaant",
    latestCommand,
    sensors: latestSensorData,
    uptime: `${process.uptime().toFixed(2)}s`,
    time: new Date().toLocaleString()
  });
});

// Receive sensor data from ESP
app.post("/api/sensor", (req, res) => {
  latestSensorData = req.body;
  console.log("📡 Sensor data received:", latestSensorData);
  res.json({ status: "ok", message: "Data logged successfully" });
});

// Receive command from web
app.post("/api/control/:command", (req, res) => {
  latestCommand = req.params.command;
  console.log(`🛰 Command updated to: ${latestCommand}`);
  res.json({ status: "ok", command: latestCommand });
});

// Send latest command to ESP
app.get("/api/command", (req, res) => {
  res.json({ command: latestCommand });
});

app.listen(PORT, () => console.log(`🚀 RoboLabo v4.9 running at http://localhost:${PORT}`));

