"use client";

import React, { useEffect, useState } from "react";
import { Users, Activity, MessageSquare, AlertCircle, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";

interface CustomerPulseProps {
  openTicketsCount: number;
}

export default function CustomerPulse({ openTicketsCount }: CustomerPulseProps) {
  const [activeCount, setActiveCount] = useState(148);
  const [interactionCount, setInteractionCount] = useState(1284);

  // Live fluctuations to make the command center feel alive
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveCount((prev) => Math.max(120, prev + Math.floor(Math.random() * 5) - 2));
      setInteractionCount((prev) => prev + Math.floor(Math.random() * 2));
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Compute sentiment percentage based on open tickets (lower tickets = higher satisfaction/sentiment)
  const sentimentScore = Math.max(70, 96 - openTicketsCount * 2);
  const healthScore = Math.max(65, 98 - openTicketsCount * 3);

  // Determine sentiment state text & color
  let sentimentEmoji = "😊";
  let sentimentColor = "text-success";
  if (sentimentScore < 80) {
    sentimentEmoji = "😐";
    sentimentColor = "text-warning";
  } else if (sentimentScore < 70) {
    sentimentEmoji = "⚠️";
    sentimentColor = "text-error";
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
      {/* Active Customers Widget */}
      <motion.div
        whileHover={{ y: -2 }}
        className="rounded-2xl p-5 border relative overflow-hidden flex flex-col justify-between h-36 backdrop-blur-md"
        style={{ background: "var(--card-bg)", borderColor: "var(--border)" }}
      >
        <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full blur-2xl pointer-events-none" />
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active Customers</span>
          <div className="h-8 w-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
            <Users className="h-4.5 w-4.5" />
          </div>
        </div>
        <div className="mt-4">
          <div className="flex items-baseline gap-1.5">
            <h3 className="text-3xl font-extrabold tracking-tight select-all tabular-nums text-white">
              {activeCount}
            </h3>
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-ping mb-1" />
          </div>
          <p className="text-[10px] text-slate-500 font-semibold mt-1">Live sync operational nodes</p>
        </div>
      </motion.div>

      {/* Open Issues Widget */}
      <motion.div
        whileHover={{ y: -2 }}
        className="rounded-2xl p-5 border relative overflow-hidden flex flex-col justify-between h-36 backdrop-blur-md"
        style={{ background: "var(--card-bg)", borderColor: "var(--border)" }}
      >
        <div className="absolute top-0 right-0 w-24 h-24 bg-accent/5 rounded-full blur-2xl pointer-events-none" />
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Open Issues</span>
          <div className="h-8 w-8 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
            <AlertCircle className="h-4.5 w-4.5" />
          </div>
        </div>
        <div className="mt-4">
          <h3 className="text-3xl font-extrabold tracking-tight select-all tabular-nums text-white">
            {openTicketsCount}
          </h3>
          <p className="text-[10px] text-slate-500 font-semibold mt-1">Pending triage escalation</p>
        </div>
      </motion.div>

      {/* Recent Interactions Widget */}
      <motion.div
        whileHover={{ y: -2 }}
        className="rounded-2xl p-5 border relative overflow-hidden flex flex-col justify-between h-36 backdrop-blur-md"
        style={{ background: "var(--card-bg)", borderColor: "var(--border)" }}
      >
        <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-2xl pointer-events-none" />
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Interactions</span>
          <div className="h-8 w-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center">
            <MessageSquare className="h-4.5 w-4.5" />
          </div>
        </div>
        <div className="mt-4">
          <h3 className="text-3xl font-extrabold tracking-tight select-all tabular-nums text-white">
            {interactionCount}
          </h3>
          <p className="text-[10px] text-slate-500 font-semibold mt-1">Total inquiries processed</p>
        </div>
      </motion.div>

      {/* Customer Sentiment Widget */}
      <motion.div
        whileHover={{ y: -2 }}
        className="rounded-2xl p-5 border relative overflow-hidden flex flex-col justify-between h-36 backdrop-blur-md"
        style={{ background: "var(--card-bg)", borderColor: "var(--border)" }}
      >
        <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Sentiment</span>
          <span className="text-2xl">{sentimentEmoji}</span>
        </div>
        <div className="mt-4">
          <div className="flex items-baseline justify-between">
            <h3 className="text-3xl font-extrabold tracking-tight select-all text-white">
              {sentimentScore}%
            </h3>
            <span className="text-[10px] font-bold text-emerald-500">Normal</span>
          </div>
          {/* Sentiment Progress Bar */}
          <div className="w-full bg-slate-800 rounded-full h-1.5 mt-2">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${sentimentScore}%` }}
              className="bg-gradient-to-r from-emerald-500 to-teal-400 h-1.5 rounded-full"
            />
          </div>
        </div>
      </motion.div>

      {/* Support Health Widget */}
      <motion.div
        whileHover={{ y: -2 }}
        className="rounded-2xl p-5 border relative overflow-hidden flex flex-col justify-between h-36 backdrop-blur-md"
        style={{ background: "var(--card-bg)", borderColor: "var(--border)" }}
      >
        <div className="absolute top-0 right-0 w-24 h-24 bg-success/5 rounded-full blur-2xl pointer-events-none" />
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Support Health</span>
          <div className="h-8 w-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
            <ShieldCheck className="h-4.5 w-4.5" />
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between gap-4">
          <div>
            <h3 className="text-2xl font-extrabold tracking-tight text-white">{healthScore}%</h3>
            <p className="text-[9px] text-slate-500 font-semibold mt-0.5">SLA Compliance Index</p>
          </div>
          {/* Circular Progress Gauge */}
          <div className="relative h-12 w-12 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-slate-800"
                strokeWidth="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <motion.path
                className="text-emerald-500 drop-shadow-[0_0_4px_rgba(16,185,129,0.3)]"
                strokeWidth="3.5"
                strokeDasharray={`${healthScore}, 100`}
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
