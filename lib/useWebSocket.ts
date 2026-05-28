"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { DashboardPayload, RegionData, SeriesPoint } from "./types";

// ── Mock data generator (used when WS is unavailable) ──────────────
const REGIONS_BASE: RegionData[] = [
  { id: "NA", name: "North America", lat: 40,  lon: -100, base: 4200, value: 4200, change: 1.2 },
  { id: "EU", name: "Europe",        lat: 52,  lon: 15,   base: 3800, value: 3800, change: -0.5 },
  { id: "AS", name: "Asia",          lat: 35,  lon: 105,  base: 6100, value: 6100, change: 3.1 },
  { id: "SA", name: "South America", lat: -15, lon: -60,  base: 1500, value: 1500, change: 0.8 },
  { id: "AF", name: "Africa",        lat: 5,   lon: 20,   base: 900,  value: 900,  change: 2.4 },
  { id: "OC", name: "Oceania",       lat: -25, lon: 135,  base: 700,  value: 700,  change: -1.1 },
];

let mockState = { requests: 124500, users: 8342, revenue: 48290, uptime: 99.97 };
let seriesHistory: SeriesPoint[] = Array.from({ length: 30 }, (_, i) => ({
  t: Date.now() - (29 - i) * 2000,
  v: Math.round(800 + Math.random() * 400 + i * 15),
}));

function generateMock(): DashboardPayload {
  mockState.requests += Math.floor(Math.random() * 300 + 50);
  mockState.users    = Math.max(0, mockState.users + Math.floor(Math.random() * 20 - 5));
  mockState.revenue  += Math.random() * 120;
  mockState.uptime    = 99.95 + Math.random() * 0.05;

  const now = Date.now();
  const newPoint: SeriesPoint = { t: now, v: Math.round(800 + Math.random() * 400) };
  seriesHistory = [...seriesHistory.slice(-29), newPoint];

  return {
    type: "update",
    ts: now,
    metrics: {
      requests: mockState.requests,
      users: mockState.users,
      revenue: +mockState.revenue.toFixed(2),
      uptime: +mockState.uptime.toFixed(4),
    },
    regions: REGIONS_BASE.map(r => ({
      ...r,
      value: Math.round(r.base * (1 + (Math.random() - 0.5) * 0.16)),
      change: +(Math.random() * 6 - 1).toFixed(1),
    })),
    series: [...seriesHistory],
    connections: Math.round(200 + Math.random() * 80),
    latency: Math.round(18 + Math.random() * 12),
  };
}

// ── Hook ───────────────────────────────────────────────────────────
export type ConnectionStatus = "connecting" | "connected" | "disconnected" | "mock";

export function useWebSocket() {
  const [data, setData] = useState<DashboardPayload>(generateMock());
  const [status, setStatus] = useState<ConnectionStatus>("connecting");
  const wsRef = useRef<WebSocket | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const reconnectRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startMock = useCallback(() => {
    setStatus("mock");
    if (timerRef.current) return;
    timerRef.current = setInterval(() => setData(generateMock()), 2000);
  }, []);

  const connect = useCallback(() => {
    const url = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:4000";
    try {
      const ws = new WebSocket(url);
      wsRef.current = ws;

      const timeout = setTimeout(() => {
        ws.close();
        startMock();
      }, 3000);

      ws.onopen = () => {
        clearTimeout(timeout);
        setStatus("connected");
        if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
      };

      ws.onmessage = (e) => {
        try { setData(JSON.parse(e.data)); } catch {}
      };

      ws.onclose = () => {
        clearTimeout(timeout);
        setStatus("disconnected");
        reconnectRef.current = setTimeout(connect, 4000);
      };

      ws.onerror = () => {
        clearTimeout(timeout);
        ws.close();
        startMock();
      };
    } catch {
      startMock();
    }
  }, [startMock]);

  useEffect(() => {
    connect();
    return () => {
      wsRef.current?.close();
      if (timerRef.current) clearInterval(timerRef.current);
      if (reconnectRef.current) clearTimeout(reconnectRef.current);
    };
  }, [connect]);

  return { data, status };
}
