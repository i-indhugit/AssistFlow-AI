"use client";

import React, { useEffect, useState } from "react";
import { Ticket, CheckCircle2, Star, BookOpen, UserCheck, Flame, BellRing } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export interface LogEvent {
  id: string;
  type: "ticket_created" | "ticket_resolved" | "feedback" | "kb_updated" | "agent_assigned";
  text: string;
  time: string;
  priority?: "low" | "medium" | "high" | "critical";
}

const MOCK_MESSAGES = [
  { type: "ticket_created", text: "New ticket #1047: 'Payment gateway timeout' raised by Priya Sharma", priority: "high" },
  { type: "agent_assigned", text: "Agent Sneha Patel assigned to high priority ticket #1047", priority: "low" },
  { type: "ticket_resolved", text: "Ticket #1044: 'Delivery latency' resolved by AI Assistant", priority: "medium" },
  { type: "feedback", text: "Priya Sharma completed CSAT survey: 5/5 Stars 😊", priority: "low" },
  { type: "kb_updated", text: "Knowledge Hub updated: 'SSO Integration Policy v2.pdf' successfully indexed", priority: "medium" },
  { type: "ticket_created", text: "New ticket #1048: 'Incorrect billing amount' raised by Rohan Gupta", priority: "critical" },
  { type: "agent_assigned", text: "Agent Rahul Verma assigned to critical ticket #1048", priority: "low" },
  { type: "ticket_resolved", text: "Ticket #1042: 'Sizing refund request' resolved by Support Bot", priority: "high" }
];

export default function LiveSupportFloor() {
  const [events, setEvents] = useState<LogEvent[]>([
    { id: "1", type: "ticket_created", text: "Priya Sharma submitted Refund Request ticket #1042", time: "Just Now", priority: "high" },
    { id: "2", type: "ticket_resolved", text: "Password Reset ticket #1043 resolved by Rahul Verma", time: "2m ago" },
    { id: "3", type: "feedback", text: "Rohan Gupta completed satisfaction survey: 5/5 Stars", time: "5m ago" },
    { id: "4", type: "kb_updated", text: "Knowledge Hub updated with RefundPolicy.pdf", time: "10m ago" },
    { id: "5", type: "agent_assigned", text: "Sneha Patel assigned to Shipping delays triage queue", time: "12m ago" }
  ]);

  // Dynamically insert new log events
  useEffect(() => {
    const interval = setInterval(() => {
      const randomMsg = MOCK_MESSAGES[Math.floor(Math.random() * MOCK_MESSAGES.length)];
      const newEvent: LogEvent = {
        id: Math.random().toString(),
        type: randomMsg.type as LogEvent["type"],
        text: randomMsg.text,
        time: "Just Now",
        priority: randomMsg.priority as LogEvent["priority"]
      };

      setEvents((prev) => {
        // Shift times for old events
        const updated = prev.map((e) => {
          if (e.time === "Just Now") return { ...e, time: "1m ago" };
          if (e.time === "1m ago") return { ...e, time: "5m ago" };
          if (e.time === "2m ago") return { ...e, time: "8m ago" };
          if (e.time === "5m ago") return { ...e, time: "15m ago" };
          if (e.time === "8m ago") return { ...e, time: "20m ago" };
          if (e.time === "10m ago") return { ...e, time: "30m ago" };
          return e;
        });
        return [newEvent, ...updated.slice(0, 5)];
      });
    }, 6000);

    return () => clearInterval(interval);
  }, []);

  const getEventConfig = (type: LogEvent["type"]) => {
    switch (type) {
      case "ticket_created":
        return { icon: Ticket, bg: "bg-blue-500/10", border: "border-blue-500/20", color: "text-blue-400" };
      case "ticket_resolved":
        return { icon: CheckCircle2, bg: "bg-emerald-500/10", border: "border-emerald-500/20", color: "text-emerald-400" };
      case "feedback":
        return { icon: Star, bg: "bg-yellow-500/10", border: "border-yellow-500/20", color: "text-yellow-400" };
      case "kb_updated":
        return { icon: BookOpen, bg: "bg-purple-500/10", border: "border-purple-500/20", color: "text-purple-400" };
      case "agent_assigned":
        return { icon: UserCheck, bg: "bg-cyan-500/10", border: "border-cyan-500/20", color: "text-cyan-400" };
    }
  };

  return (
    <div className="rounded-2xl border p-6 flex flex-col h-full relative overflow-hidden backdrop-blur-md"
         style={{ background: "var(--card-bg)", borderColor: "var(--border)" }}>
      
      {/* Glow elements */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full blur-2xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b mb-6" style={{ borderColor: "var(--border)" }}>
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Live Support Floor</h3>
        </div>
        <div className="text-[10px] text-slate-500 font-extrabold uppercase tracking-widest flex items-center gap-1.5">
          <BellRing className="h-3.5 w-3.5 text-primary" />
          <span>Mission Feed</span>
        </div>
      </div>

      {/* Events List */}
      <div className="flex-1 flex flex-col gap-3.5 justify-start overflow-hidden min-h-[300px]">
        <AnimatePresence initial={false}>
          {events.map((event) => {
            const cfg = getEventConfig(event.type);
            const Icon = cfg.icon;
            return (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, height: 0, y: 15 }}
                animate={{ opacity: 1, height: "auto", y: 0 }}
                exit={{ opacity: 0, height: 0, y: -15 }}
                transition={{ duration: 0.3, type: "spring", stiffness: 300, damping: 25 }}
                className={`border rounded-xl p-3.5 flex items-center justify-between gap-4 transition-all relative overflow-hidden ${cfg.bg} ${cfg.border}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 border border-white/5`}>
                    <Icon className={`h-4.5 w-4.5 ${cfg.color}`} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white leading-normal truncate pr-4">
                      {event.text}
                    </p>
                    {event.priority && (
                      <span className={`inline-flex items-center gap-1 text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded-full mt-1 border ${
                        event.priority === "critical"
                          ? "bg-red-500/10 border-red-500/20 text-red-400"
                          : event.priority === "high"
                          ? "bg-amber-500/10 border-amber-500/20 text-amber-400"
                          : "bg-slate-800 border-slate-700 text-slate-400"
                      }`}>
                        {event.priority === "critical" && <Flame className="h-2 w-2 animate-pulse" />}
                        {event.priority} Priority
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-[9px] text-slate-500 font-bold shrink-0">{event.time}</div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      <div className="mt-4 pt-4 border-t text-[9px] text-slate-500 flex items-center justify-between font-bold" style={{ borderColor: "var(--border)" }}>
        <span>Triage Protocol: Active</span>
        <span className="text-primary hover:underline cursor-pointer">Floor settings</span>
      </div>
    </div>
  );
}
