// server/ws-server.js
// Standalone WebSocket server that pushes live analytics data
const { WebSocketServer } = require("ws");

const PORT = 4000;
const wss = new WebSocketServer({ port: PORT });

console.log(`[WS] Server running on ws://localhost:${PORT}`);

// ── Data generators ────────────────────────────────────────────────
const REGIONS = [
  { id: "NA", name: "North America", lat: 40, lon: -100, base: 4200 },
  { id: "EU", name: "Europe",        lat: 52, lon: 15,   base: 3800 },
  { id: "AS", name: "Asia",          lat: 35, lon: 105,  base: 6100 },
  { id: "SA", name: "South America", lat: -15, lon: -60, base: 1500 },
  { id: "AF", name: "Africa",        lat: 5,  lon: 20,   base: 900  },
  { id: "OC", name: "Oceania",       lat: -25, lon: 135, base: 700  },
];

const METRICS = { requests: 124500, users: 8342, revenue: 48290, uptime: 99.97 };

function jitter(base, pct = 0.08) {
  return Math.round(base * (1 + (Math.random() - 0.5) * 2 * pct));
}

function buildPayload() {
  METRICS.requests += Math.floor(Math.random() * 300 + 50);
  METRICS.users    += Math.floor(Math.random() * 20 - 5);
  METRICS.revenue  += Math.random() * 120;
  METRICS.uptime    = 99.95 + Math.random() * 0.05;

  const regions = REGIONS.map(r => ({
    ...r,
    value: jitter(r.base),
    change: +(Math.random() * 6 - 1).toFixed(1),
  }));

  // Rolling 30-point time series (last 30 ticks)
  const now = Date.now();
  const series = Array.from({ length: 30 }, (_, i) => ({
    t: now - (29 - i) * 2000,
    v: Math.round(800 + Math.random() * 400 + i * 15),
  }));

  return {
    type: "update",
    ts: now,
    metrics: {
      requests: METRICS.requests,
      users:    Math.max(0, METRICS.users),
      revenue:  +METRICS.revenue.toFixed(2),
      uptime:   +METRICS.uptime.toFixed(4),
    },
    regions,
    series,
    connections: Math.round(200 + Math.random() * 80),
    latency:     Math.round(18 + Math.random() * 12),
  };
}

// ── Broadcast loop ─────────────────────────────────────────────────
setInterval(() => {
  const payload = JSON.stringify(buildPayload());
  for (const client of wss.clients) {
    if (client.readyState === 1) client.send(payload);
  }
}, 2000);

wss.on("connection", (ws) => {
  console.log("[WS] Client connected");
  ws.send(JSON.stringify(buildPayload())); // immediate first frame
  ws.on("close", () => console.log("[WS] Client disconnected"));
});
