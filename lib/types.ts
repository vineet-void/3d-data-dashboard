export interface RegionData {
  id: string;
  name: string;
  lat: number;
  lon: number;
  base: number;
  value: number;
  change: number;
}

export interface SeriesPoint {
  t: number;
  v: number;
}

export interface DashboardPayload {
  type: "update";
  ts: number;
  metrics: {
    requests: number;
    users: number;
    revenue: number;
    uptime: number;
  };
  regions: RegionData[];
  series: SeriesPoint[];
  connections: number;
  latency: number;
}
