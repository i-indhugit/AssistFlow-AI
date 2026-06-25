"use client";

import React from "react";
import { Check, ArrowRight, UserPlus, ShoppingBag, AlertTriangle, ShieldCheck, Heart, Award } from "lucide-react";
import { motion } from "framer-motion";

interface CustomerJourneyProps {
  currentMilestone: number; // 0 to 5
  customerName: string;
}

const MILESTONES = [
  { label: "Joined", desc: "Profile initialized", icon: UserPlus },
  { label: "First Purchase", desc: "First checkout completed", icon: ShoppingBag },
  { label: "Support Request", desc: "Ticket escalation logged", icon: AlertTriangle },
  { label: "Issue Resolved", desc: "Resolved in SLA limit", icon: ShieldCheck },
  { label: "Feedback", desc: "Left positive review", icon: Heart },
  { label: "Loyalist", desc: "Premium tier reached", icon: Award }
];

export default function CustomerJourney({ currentMilestone, customerName }: CustomerJourneyProps) {
  return (
    <div className="rounded-2xl border p-6 relative overflow-hidden backdrop-blur-md"
         style={{ background: "var(--card-bg)", borderColor: "var(--border)" }}>
      
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-8 border-b pb-4" style={{ borderColor: "var(--border)" }}>
        <div>
          <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
            <span>Customer Journey Timeline</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Visual tracking of lifecycle events for <span className="text-emerald-400 font-bold">{customerName}</span>
          </p>
        </div>
        <div className="text-[10px] bg-primary/10 border border-primary/20 text-emerald-400 font-bold px-2.5 py-1 rounded-full uppercase tracking-wider self-start sm:self-auto">
          Stage {currentMilestone + 1}: {MILESTONES[currentMilestone].label}
        </div>
      </div>

      {/* Timeline Layout */}
      <div className="relative">
        
        {/* Horizontal Connector Line (Desktop) */}
        <div className="hidden lg:block absolute top-6 left-8 right-8 h-0.5 bg-slate-800" />
        
        {/* Active Connector Progress Bar */}
        <div className="hidden lg:block absolute top-6 left-8 h-0.5 bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 transition-all duration-500"
             style={{ width: `${(currentMilestone / (MILESTONES.length - 1)) * 90}%` }} />

        {/* Vertical Connector Line (Mobile) */}
        <div className="lg:hidden absolute left-6 top-4 bottom-4 w-0.5 bg-slate-800" />
        
        {/* Vertical Active Connector (Mobile) */}
        <div className="lg:hidden absolute left-6 top-4 w-0.5 bg-gradient-to-b from-emerald-500 to-teal-400 transition-all duration-500"
             style={{ height: `${(currentMilestone / (MILESTONES.length - 1)) * 90}%` }} />

        {/* Journey Milestones Nodes */}
        <div className="grid grid-cols-1 lg:grid-cols-6 gap-8 lg:gap-4 relative z-10">
          {MILESTONES.map((step, idx) => {
            const isCompleted = idx < currentMilestone;
            const isActive = idx === currentMilestone;
            const isUpcoming = idx > currentMilestone;
            const Icon = step.icon;

            return (
              <div key={idx} className="flex lg:flex-col items-start lg:items-center text-left lg:text-center gap-4 lg:gap-3 group">
                
                {/* Node circle */}
                <div className="relative flex items-center justify-center shrink-0">
                  {isActive && (
                    <motion.div
                      layoutId="pulse-ring"
                      className="absolute inset-0 bg-emerald-500/20 rounded-full scale-150 animate-ping"
                    />
                  )}
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    className={`h-12 w-12 rounded-full border-2 flex items-center justify-center transition-all ${
                      isCompleted
                        ? "bg-emerald-950/60 border-emerald-500 text-emerald-400"
                        : isActive
                        ? "bg-gradient-to-br from-emerald-500 to-teal-500 border-white/20 text-white shadow-lg shadow-emerald-500/20"
                        : "bg-slate-950 border-slate-800 text-slate-500"
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="h-4.5 w-4.5 stroke-[3]" />
                    ) : (
                      <Icon className="h-4.5 w-4.5" />
                    )}
                  </motion.div>
                </div>

                {/* Text details */}
                <div className="flex flex-col">
                  <h4 className={`text-xs font-extrabold ${
                    isActive ? "text-white" : isCompleted ? "text-slate-300" : "text-slate-500"
                  }`}>
                    {step.label}
                  </h4>
                  <p className="text-[10px] text-slate-500 mt-0.5 leading-normal max-w-[140px] lg:mx-auto">
                    {step.desc}
                  </p>
                </div>

              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}
