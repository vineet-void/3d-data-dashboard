"use client";
import { ReactNode, useEffect, useRef } from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

const COLOR_MAP: Record<string, { text: string; glow: string; bg: string }> = {
  cyan:  { text: "#00d4ff", glow: "rgba(0,212,255,0.15)",  bg: "rgba(0,212,255,0.06)" },
  teal:  { text: "#00ffcc", glow: "rgba(0,255,204,0.15)",  bg: "rgba(0,255,204,0.06)" },
  amber: { text: "#ffaa00", glow: "rgba(255,170,0,0.15)",  bg: "rgba(255,170,0,0.06)"  },
  green: { text: "#00ff88", glow: "rgba(0,255,136,0.15)",  bg: "rgba(0,255,136,0.06)"  },
  rose:  { text: "#ff4d7d", glow: "rgba(255,77,125,0.15)", bg: "rgba(255,77,125,0.06)" },
};

interface MetricCardProps {
  label: string;
  value: string;
  raw: number;
  icon: ReactNode;
  color: string;
  trend: number;
}

export default function MetricCard({ label, value, icon, color, trend }: MetricCardProps) {
  const c = COLOR_MAP[color] ?? COLOR_MAP.cyan;
  const valueRef = useRef<HTMLDivElement>(null);
  const prevVal = useRef(value);

  useEffect(() => {
    if (prevVal.current !== value && valueRef.current) {
      valueRef.current.classList.remove("count-anim");
      void valueRef.current.offsetWidth;
      valueRef.current.classList.add("count-anim");
      prevVal.current = value;
    }
  }, [value]);

  return (
    <div
      className="rounded-2xl border p-4 flex flex-col gap-3 transition-all duration-300"
      style={{
        background: `linear-gradient(135deg, var(--card), ${c.bg})`,
        borderColor: "var(--border)",
        boxShadow: `0 0 0 1px var(--border), inset 0 0 30px ${c.bg}`,
      }}
    >
      {/* Icon + label */}
      <div className="flex items-center justify-between">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: c.bg, color: c.text, border: `1px solid ${c.glow}` }}
        >
          {icon}
        </div>
        {/* Trend */}
        <div
          className="flex items-center gap-1 text-xs font-mono"
          style={{ color: trend > 0 ? "#00ff88" : trend < 0 ? "#ff4d7d" : "#4a6080" }}
        >
          {trend > 0 ? <TrendingUp size={12} /> : trend < 0 ? <TrendingDown size={12} /> : <Minus size={12} />}
          {trend !== 0 ? `${trend > 0 ? "+" : ""}${trend}%` : "stable"}
        </div>
      </div>

      {/* Value */}
      <div>
        <div
          ref={valueRef}
          className="text-2xl font-bold font-mono count-anim"
          style={{ color: c.text, textShadow: `0 0 20px ${c.glow}` }}
        >
          {value}
        </div>
        <div className="text-xs mt-0.5 font-mono uppercase tracking-widest" style={{ color: "var(--dim)" }}>
          {label}
        </div>
      </div>
    </div>
  );
}
