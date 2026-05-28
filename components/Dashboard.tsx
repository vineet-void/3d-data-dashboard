"use client";
import { useWebSocket } from "@/lib/useWebSocket";
import GlobeCanvas from "./GlobeCanvas";
import MetricCard from "./MetricCard";
import LiveChart from "./LiveChart";
import RegionTable from "./RegionTable";
import StatusBar from "./StatusBar";
import { fmt, fmtMoney } from "@/lib/utils";
import { Activity, Users, DollarSign, Wifi } from "lucide-react";

export default function Dashboard() {
  const { data, status } = useWebSocket();

  return (
    <div
      className="min-h-screen scanlines relative"
      style={{ background: "var(--bg)" }}
    >
      {/* Ambient grid background */}
      <div className="fixed inset-0 grid-bg pointer-events-none" />

      {/* Cyan top-left glow */}
      <div
        className="fixed top-0 left-0 w-[600px] h-[600px] pointer-events-none"
        style={{
          background: "radial-gradient(circle at 0% 0%, rgba(0,212,255,0.08) 0%, transparent 60%)",
        }}
      />
      {/* Teal bottom-right glow */}
      <div
        className="fixed bottom-0 right-0 w-[500px] h-[500px] pointer-events-none"
        style={{
          background: "radial-gradient(circle at 100% 100%, rgba(0,255,204,0.06) 0%, transparent 60%)",
        }}
      />

      <div className="relative z-10 flex flex-col h-screen overflow-hidden">
        {/* ── Header ── */}
        <header
          className="flex items-center justify-between px-6 py-3 border-b shrink-0"
          style={{ borderColor: "var(--border)", background: "rgba(7,11,20,0.8)", backdropFilter: "blur(12px)" }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold font-mono glow-cyan"
              style={{ background: "linear-gradient(135deg, #00d4ff22, #00ffcc22)", border: "1px solid var(--cyan)", color: "var(--cyan)" }}
            >
              3D
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-widest uppercase" style={{ color: "var(--cyan)", letterSpacing: "0.15em" }}>
                Data Dashboard
              </h1>
              <p className="text-xs font-mono" style={{ color: "var(--dim)" }}>Real-time analytics · Three.js · WebSocket</p>
            </div>
          </div>

          <StatusBar status={status} latency={data.latency} connections={data.connections} />
        </header>

        {/* ── Main grid ── */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6">
          <div className="max-w-[1600px] mx-auto space-y-4">

            {/* Row 1: Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <MetricCard
                label="Total Requests"
                value={fmt(data.metrics.requests)}
                raw={data.metrics.requests}
                icon={<Activity size={16} />}
                color="cyan"
                trend={+2.4}
              />
              <MetricCard
                label="Active Users"
                value={fmt(data.metrics.users)}
                raw={data.metrics.users}
                icon={<Users size={16} />}
                color="teal"
                trend={+1.1}
              />
              <MetricCard
                label="Revenue"
                value={fmtMoney(data.metrics.revenue)}
                raw={data.metrics.revenue}
                icon={<DollarSign size={16} />}
                color="amber"
                trend={+5.2}
              />
              <MetricCard
                label="Uptime"
                value={data.metrics.uptime.toFixed(2) + "%"}
                raw={data.metrics.uptime}
                icon={<Wifi size={16} />}
                color="green"
                trend={0}
              />
            </div>

            {/* Row 2: Globe + Chart */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
              {/* Globe */}
              <div
                className="lg:col-span-3 rounded-2xl overflow-hidden border"
                style={{ background: "var(--card)", borderColor: "var(--border)", height: "380px" }}
              >
                <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: "var(--border)" }}>
                  <span className="text-xs font-mono uppercase tracking-widest" style={{ color: "var(--dim)" }}>
                    Global Traffic Distribution
                  </span>
                  <span className="text-xs font-mono" style={{ color: "var(--cyan)" }}>
                    LIVE ●
                  </span>
                </div>
                <div style={{ height: "calc(100% - 44px)" }}>
                  <GlobeCanvas regions={data.regions} />
                </div>
              </div>

              {/* Live Chart */}
              <div
                className="lg:col-span-2 rounded-2xl border"
                style={{ background: "var(--card)", borderColor: "var(--border)", height: "380px" }}
              >
                <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: "var(--border)" }}>
                  <span className="text-xs font-mono uppercase tracking-widest" style={{ color: "var(--dim)" }}>
                    Request Throughput
                  </span>
                  <span className="text-xs font-mono" style={{ color: "var(--teal)" }}>
                    2s interval
                  </span>
                </div>
                <div style={{ height: "calc(100% - 44px)" }}>
                  <LiveChart series={data.series} />
                </div>
              </div>
            </div>

            {/* Row 3: Region table */}
            <div
              className="rounded-2xl border"
              style={{ background: "var(--card)", borderColor: "var(--border)" }}
            >
              <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: "var(--border)" }}>
                <span className="text-xs font-mono uppercase tracking-widest" style={{ color: "var(--dim)" }}>
                  Regional Breakdown
                </span>
                <span className="text-xs font-mono" style={{ color: "var(--dim)" }}>
                  {data.ts ? new Date(data.ts).toLocaleTimeString() : "—"}
                </span>
              </div>
              <RegionTable regions={data.regions} />
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
