"use client";

import React, { useEffect, useState } from "react";
import { ShieldAlert, Compass } from "lucide-react";
import { motion } from "framer-motion";

interface RadarMetric {
  name: string;
  value: number; // 0 to 100
}

export default function SupportRadar() {
  const [metrics, setMetrics] = useState<RadarMetric[]>([
    { name: "Refund Requests", value: 85 },
    { name: "Shipping Problems", value: 65 },
    { name: "Account Issues", value: 75 },
    { name: "Billing Questions", value: 50 },
    { name: "Technical Issues", value: 40 }
  ]);

  // Fluctuations to make the radar feel like a real scanning sensor
  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics((prev) =>
        prev.map((m) => {
          const change = Math.floor(Math.random() * 7) - 3;
          return {
            ...m,
            value: Math.min(100, Math.max(25, m.value + change))
          };
        })
      );
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const width = 300;
  const height = 300;
  const centerX = width / 2;
  const centerY = height / 2;
  const maxRadius = 100;

  // Angles for 5 vertices (in radians)
  const getCoordinates = (index: number, val: number) => {
    const angle = (Math.PI * 2 / 5) * index - Math.PI / 2;
    const r = (val / 100) * maxRadius;
    return {
      x: centerX + r * Math.cos(angle),
      y: centerY + r * Math.sin(angle)
    };
  };

  // Concentric pentagon coordinate calculation
  const getWebPath = (scale: number) => {
    const coords = Array.from({ length: 5 }).map((_, i) => getCoordinates(i, scale));
    return coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x} ${c.y}`).join(" ") + " Z";
  };

  // Main data polygon path
  const dataPoints = metrics.map((m, i) => getCoordinates(i, m.value));
  const dataPath = dataPoints.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ") + " Z";

  return (
    <div className="rounded-2xl border p-6 flex flex-col items-center justify-between h-full relative overflow-hidden backdrop-blur-md"
         style={{ background: "var(--card-bg)", borderColor: "var(--border)" }}>
      
      {/* Glow */}
      <div className="absolute top-0 left-0 w-24 h-24 bg-accent/5 rounded-full blur-2xl pointer-events-none" />

      {/* Header */}
      <div className="w-full flex items-center justify-between pb-4 border-b mb-6" style={{ borderColor: "var(--border)" }}>
        <div className="flex items-center gap-2">
          <Compass className="h-4.5 w-4.5 text-accent animate-spin-slow" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Support Radar</h3>
        </div>
        <span className="text-[10px] text-accent font-extrabold uppercase tracking-widest bg-accent/10 border border-accent/20 px-2 py-0.5 rounded-full">
          Live Sweeping
        </span>
      </div>

      {/* Radar Graphic Container */}
      <div className="relative w-[300px] h-[300px] flex items-center justify-center">
        
        {/* Radar Rotating Sweep Line */}
        <div className="absolute w-[200px] h-[200px] rounded-full border border-accent/20 flex items-center justify-center pointer-events-none overflow-hidden">
          {/* Circular Gradients */}
          <div className="absolute inset-8 rounded-full border border-accent/10" />
          <div className="absolute inset-16 rounded-full border border-accent/5" />
          <div className="absolute inset-24 rounded-full border border-accent/5" />
          
          {/* Rotating sweep cone */}
          <div className="absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,transparent_50%,rgba(6,182,212,0.12)_100%)] animate-spin"
               style={{ animationDuration: "6s", animationTimingFunction: "linear" }} />
        </div>

        {/* SVG Radar Map */}
        <svg className="w-full h-full absolute z-10 overflow-visible" viewBox={`0 0 ${width} ${height}`}>
          
          {/* Concentric grids (25%, 50%, 75%, 100%) */}
          {[25, 50, 75, 100].map((scale) => (
            <path
              key={scale}
              d={getWebPath(scale)}
              fill="none"
              stroke="var(--border)"
              strokeWidth="0.75"
              strokeDasharray="2"
            />
          ))}

          {/* Core axes */}
          {Array.from({ length: 5 }).map((_, i) => {
            const endpoint = getCoordinates(i, 100);
            return (
              <line
                key={i}
                x1={centerX}
                y1={centerY}
                x2={endpoint.x}
                y2={endpoint.y}
                stroke="var(--border)"
                strokeWidth="0.75"
              />
            );
          })}

          {/* Shaded Data Polygon */}
          <motion.path
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            d={dataPath}
            fill="rgba(6, 182, 212, 0.15)"
            stroke="var(--accent)"
            strokeWidth="2"
            className="drop-shadow-[0_0_8px_rgba(6,182,212,0.4)]"
          />

          {/* Dots on Vertices */}
          {dataPoints.map((pt, i) => (
            <circle
              key={i}
              cx={pt.x}
              cy={pt.y}
              r="4.5"
              fill="var(--accent)"
              stroke="var(--card-bg)"
              strokeWidth="1.5"
              className="drop-shadow-[0_0_4px_rgba(6,182,212,0.6)]"
            />
          ))}

          {/* Category Label Overlays */}
          {metrics.map((m, i) => {
            const angle = (Math.PI * 2 / 5) * i - Math.PI / 2;
            const textRadius = maxRadius + 28;
            const x = centerX + textRadius * Math.cos(angle);
            const y = centerY + textRadius * Math.sin(angle);

            // Compute anchor/text-alignment based on horizontal position
            let textAnchor: "inherit" | "end" | "middle" | "start" = "middle";
            if (Math.cos(angle) > 0.3) textAnchor = "start";
            if (Math.cos(angle) < -0.3) textAnchor = "end";

            return (
              <g key={i}>
                <text
                  x={x}
                  y={y - 4}
                  fill="var(--fg)"
                  fontSize="10"
                  fontWeight="bold"
                  textAnchor={textAnchor}
                  className="font-sans antialiased"
                >
                  {m.name}
                </text>
                <text
                  x={x}
                  y={y + 8}
                  fill="var(--accent)"
                  fontSize="9"
                  fontWeight="extrabold"
                  textAnchor={textAnchor}
                  className="font-mono antialiased"
                >
                  {m.value}% load
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="w-full flex items-center justify-between text-[9px] text-slate-500 font-bold border-t pt-4 mt-4" style={{ borderColor: "var(--border)" }}>
        <span className="flex items-center gap-1">
          <ShieldAlert className="h-3 w-3 text-accent" />
          Anomaly detection: active
        </span>
        <span>Scanning frequency: 1.5 GHz</span>
      </div>

      {/* Tailwind rotation utility */}
      <style jsx global>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 12s linear infinite;
        }
      `}</style>
    </div>
  );
}
