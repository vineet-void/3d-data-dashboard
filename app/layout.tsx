import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "3D Data Dashboard",
  description: "Real-time analytics dashboard with Three.js globe and WebSocket live updates.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
