"use client";
import { ConnectionStatus } from "@/lib/useWebSocket";
import { Wifi, WifiOff, Radio } from "lucide-react";

const STATUS_CONFIG = {
  connecting:   { color: "#ffaa00", label: "Connecting…",  Icon: Radio },
  connected:    { color: "#00ff88", label: "Live",         Icon: Wifi  },
  disconnected: { color: "#ff4d7d", label: "Disconnected", Icon: WifiOff },
  mock:         { color: "#00d4ff", label: "Demo mode",    Icon: Radio },
};

interface StatusBarProps {
  status: ConnectionStatus;
  latency: number;
  connections: number;
}

export default function StatusBar({ status, latency, connections }: StatusBarProps) {
  const { color, label, Icon } = STATUS_CONFIG[status];

  return (
    <div className="flex items-center gap-4 text-xs font-mono">
      {/* Latency */}
      <div className="hidden sm:flex items-center gap-1.5" style={{ color: "var(--dim)" }}>
        <span style={{ color: latency < 25 ? "#00ff88" : "#ffaa00" }}>{latency}ms</span>
        <span>latency</span>
      </div>

      {/* Connections */}
      <div className="hidden sm:flex items-center gap-1.5" style={{ color: "var(--dim)" }}>
        <span style={{ color: "var(--cyan)" }}>{connections}</span>
        <span>conns</span>
      </div>

      {/* Status */}
      <div
        className="flex items-center gap-2 px-3 py-1.5 rounded-full border"
        style={{ borderColor: color + "44", background: color + "11", color }}
      >
        <span
          className="w-1.5 h-1.5 rounded-full status-dot"
          style={{ background: color }}
        />
        <Icon size={12} />
        <span>{label}</span>
      </div>
    </div>
  );
}
