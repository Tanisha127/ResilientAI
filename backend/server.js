import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import http from "http";
import { WebSocketServer, WebSocket } from "ws";
import mongoose from "mongoose";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

import aiRoutes from "./routes/ai.js";
import ordersRoutes from "./routes/orders.js";
import demandRoutes from "./routes/demand.js";
import routeOptRoutes from "./routes/routeOptimization.js";
import simulateRoutes from "./routes/simulate.js";
import alertsRoutes from "./routes/alerts.js";
import etaRoutes from "./routes/eta.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);

// WebSocket
const wss = new WebSocketServer({ server });
const clients = new Set();

wss.on("connection", (ws) => {
  clients.add(ws);
  console.log(`[WS] Client connected. Total: ${clients.size}`);

  ws.send(JSON.stringify({ type: "CONNECTED" }));

  ws.on("close", () => {
    clients.delete(ws);
  });
});

function broadcast(data) {
  const msg = JSON.stringify(data);
  clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) client.send(msg);
  });
}

global.broadcast = broadcast;

// Middleware
app.use(cors());
app.use(express.json());
app.use("/api", aiRoutes);

// Other routes
app.use('/api/orders', ordersRoutes);
app.use('/api/demand', demandRoutes);
app.use('/api/routes', routeOptRoutes);
app.use('/api/simulate', simulateRoutes);
app.use('/api/alerts', alertsRoutes);
app.use('/api/eta', etaRoutes);

// Uploads
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);

// DB
mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/resilientai")
  .then(() => console.log("MongoDB connected"))
  .catch(() => console.log("MongoDB not connected (mock mode)"));

// Start
const PORT = process.env.PORT || 5001;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});