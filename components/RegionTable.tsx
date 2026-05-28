"use client";
import { RegionData } from "@/lib/types";
import { fmt } from "@/lib/utils";
import { TrendingUp, TrendingDown } from "lucide-react";

interface RegionTableProps {
  regions: RegionData[];
}

export default function RegionTable({ regions }: RegionTableProps) {
  const sorted = [...regions].sort((a, b) => b.value - a.value);
  const max = sorted[0]?.value ?? 1;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b" style={{ borderColor: "var(--border)" }}>
            {["Region", "Requests", "Change", "Share", "Bar"].map(h => (
              <th
                key={h}
                className="text-left px-4 py-2.5 text-xs font-mono uppercase tracking-widest"
                style={{ color: "var(--dim)" }}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((r) => {
            const pct = (r.value / max) * 100;
            const isUp = r.change >= 0;
            return (
              <tr
                key={r.id}
                className="border-b transition-colors hover:bg-white/[0.02]"
                style={{ borderColor: "var(--border)" }}
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span
                      className="text-xs font-mono px-1.5 py-0.5 rounded"
                      style={{ background: "var(--border)", color: "var(--cyan)" }}
                    >
                      {r.id}
                    </span>
                    <span className="font-medium" style={{ color: "var(--text)" }}>{r.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 font-mono text-sm" style={{ color: "var(--cyan)" }}>
                  {fmt(r.value)}
                </td>
                <td className="px-4 py-3">
                  <div
                    className="flex items-center gap-1 text-xs font-mono"
                    style={{ color: isUp ? "#00ff88" : "#ff4d7d" }}
                  >
                    {isUp ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                    {isUp ? "+" : ""}{r.change}%
                  </div>
                </td>
                <td className="px-4 py-3 font-mono text-xs" style={{ color: "var(--dim)" }}>
                  {((r.value / sorted.reduce((s, x) => s + x.value, 0)) * 100).toFixed(1)}%
                </td>
                <td className="px-4 py-3 w-40">
                  <div className="w-full rounded-full h-1.5" style={{ background: "var(--border)" }}>
                    <div
                      className="h-1.5 rounded-full transition-all duration-700"
                      style={{
                        width: `${pct}%`,
                        background: `linear-gradient(90deg, var(--cyan), var(--teal))`,
                        boxShadow: "0 0 8px rgba(0,212,255,0.4)",
                      }}
                    />
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
