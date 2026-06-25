"use client";

import React, { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { 
  Settings as SettingsIcon, 
  Sun, 
  Moon, 
  Clock, 
  Sliders, 
  ShieldCheck, 
  Users, 
  CheckCircle2, 
  Sparkles,
  Server,
  Zap
} from "lucide-react";
import { motion } from "framer-motion";

export default function AdminSettingsPage() {
  const { theme, setTheme } = useTheme();
  
  // 1. SLA Targets States
  const [slaCritical, setSlaCritical] = useState("2");
  const [slaHigh, setSlaHigh] = useState("6");
  const [slaMedium, setSlaMedium] = useState("24");
  const [slaLow, setSlaLow] = useState("48");

  // 2. AI Grounding States
  const [confidenceThreshold, setConfidenceThreshold] = useState(70);
  const [autoEscalateBreached, setAutoEscalateBreached] = useState(true);

  // 3. Routing States
  const [routingAlgorithm, setRoutingAlgorithm] = useState("load-balanced");
  
  // 4. Save States
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Simulated Agent Roster
  const [agents, setAgents] = useState([
    { id: 1, name: "Jessica Carter", role: "Tier 1 Support Agent", status: "Active", workload: 3 },
    { id: 2, name: "Marcus Sterling", role: "Tier 2 Lead Agent", status: "Active", workload: 5 },
    { id: 3, name: "Samantha Cole", role: "Billing Specialist", status: "Offline", workload: 0 },
    { id: 4, name: "Devon Miller", role: "Warranty Coordinator", status: "Break", workload: 2 }
  ]);

  // Load preferences from localStorage on mount
  useEffect(() => {
    const savedCritical = localStorage.getItem("sla_critical");
    const savedHigh = localStorage.getItem("sla_high");
    const savedMed = localStorage.getItem("sla_medium");
    const savedLow = localStorage.getItem("sla_low");
    const savedConf = localStorage.getItem("ai_confidence");
    const savedAlgo = localStorage.getItem("routing_algo");

    setTimeout(() => {
      if (savedCritical) setSlaCritical(savedCritical);
      if (savedHigh) setSlaHigh(savedHigh);
      if (savedMed) setSlaMedium(savedMed);
      if (savedLow) setSlaLow(savedLow);
      if (savedConf) setConfidenceThreshold(parseInt(savedConf, 10));
      if (savedAlgo) setRoutingAlgorithm(savedAlgo);
    }, 0);
  }, []);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem("sla_critical", slaCritical);
    localStorage.setItem("sla_high", slaHigh);
    localStorage.setItem("sla_medium", slaMedium);
    localStorage.setItem("sla_low", slaLow);
    localStorage.setItem("ai_confidence", confidenceThreshold.toString());
    localStorage.setItem("routing_algo", routingAlgorithm);

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto space-y-8 text-white">
      
      {/* Toast Alert Banner */}
      {savedSuccess && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-2 bg-emerald-950 border border-emerald-500/30 px-4 py-3 rounded-xl shadow-2xl text-xs font-bold text-emerald-400 animate-pulse">
          <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400" />
          <span>System configurations saved successfully!</span>
        </div>
      )}

      {/* Page Title */}
      <div className="border-b border-slate-900 pb-6">
        <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400">
          Ops Preference Settings
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Configure SLA compliance parameters, AI routing thresholds, routing systems, and view operational teams.
        </p>
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-8">
        
        {/* Workspace Theme Preference Panel */}
        <div className="p-6 rounded-2xl border border-white/5 bg-slate-900/20 space-y-5 backdrop-blur-md">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <Sun className="h-4.5 w-4.5 text-emerald-400" /> Workspace Appearance
          </h3>
          <p className="text-[10px] text-slate-500 font-semibold leading-normal">
            Choose your preferred viewing workspace. Theme configurations are saved globally.
          </p>

          <div className="grid grid-cols-2 gap-4">
            {[
              { id: "light", label: "Light Mode", desc: "Sleek soft-white workspace", icon: Sun, color: "text-amber-500" },
              { id: "dark", label: "Dark Mode", desc: "Operations Command dark-navy room", icon: Moon, color: "text-indigo-400" }
            ].map((t) => {
              const isActive = theme === t.id;
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTheme(t.id)}
                  className={`p-4 rounded-xl border text-left cursor-pointer transition-all duration-200 ${
                    isActive 
                      ? "bg-emerald-500/5 border-emerald-500/50 text-white" 
                      : "bg-slate-950/40 border-white/5 hover:border-slate-800 text-slate-450 hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`h-4.5 w-4.5 ${t.color}`} />
                    <span className="text-xs font-bold">{t.label}</span>
                  </div>
                  <p className="text-[9px] text-slate-500 mt-2 font-semibold leading-snug">{t.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* SLA Policy Threshold Panel */}
        <div className="p-6 rounded-2xl border border-white/5 bg-slate-900/20 space-y-5 backdrop-blur-md">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <Clock className="h-4.5 w-4.5 text-emerald-400" /> SLA Response & Resolution Windows
          </h3>
          <p className="text-[10px] text-slate-500 font-semibold leading-normal">
            Set maximum time parameters allowed for resolving tickets by urgency priority level.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Critical Priority", val: slaCritical, set: setSlaCritical, unit: "Hours" },
              { label: "High Priority", val: slaHigh, set: setSlaHigh, unit: "Hours" },
              { label: "Medium Priority", val: slaMedium, set: setSlaMedium, unit: "Hours" },
              { label: "Low Priority", val: slaLow, set: setSlaLow, unit: "Hours" }
            ].map((sla, idx) => (
              <div key={idx} className="bg-slate-950/40 border border-white/5 p-4 rounded-xl space-y-2">
                <label className="block text-[9px] font-extrabold uppercase tracking-wider text-slate-500">{sla.label}</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="1"
                    max="168"
                    value={sla.val}
                    onChange={(e) => sla.set(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-900 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500/50"
                  />
                  <span className="text-[9px] text-slate-500 font-extrabold uppercase">{sla.unit}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Agent Configuration Panel */}
        <div className="p-6 rounded-2xl border border-white/5 bg-slate-900/20 space-y-5 backdrop-blur-md">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <Sparkles className="h-4.5 w-4.5 text-emerald-400" /> AI Agent Grounding & Triage Rules
          </h3>
          <p className="text-[10px] text-slate-500 font-semibold leading-normal">
            Configure boundaries governing the RAG automated assistant routing logs and confidence scoring models.
          </p>

          <div className="space-y-6">
            {/* Confidence Threshold Slider */}
            <div className="space-y-2.5 bg-slate-950/40 border border-white/5 p-4.5 rounded-xl">
              <div className="flex justify-between items-baseline">
                <span className="text-xs font-bold text-white">Auto-Reply Confidence Threshold</span>
                <span className="text-xs font-extrabold text-emerald-400">{confidenceThreshold}%</span>
              </div>
              <p className="text-[9px] text-slate-500 leading-normal font-semibold">
                Minimum semantic similarity confidence score required for AI auto-reply. Below this value, queries route to the human ticket triage inbox.
              </p>
              <input
                type="range"
                min="40"
                max="95"
                step="5"
                value={confidenceThreshold}
                onChange={(e) => setConfidenceThreshold(parseInt(e.target.value, 10))}
                className="w-full accent-emerald-500 h-1.5 bg-slate-900 rounded-lg cursor-pointer mt-2"
              />
            </div>

            {/* Escalate toggle */}
            <div className="flex items-center justify-between p-4.5 bg-slate-950/40 border border-white/5 rounded-xl">
              <div className="flex gap-3 items-start pr-4">
                <Zap className="h-4.5 w-4.5 text-slate-500 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <p className="font-bold">Auto-Escalate SLA Breaches</p>
                  <p className="text-[9px] text-slate-500 mt-0.5 leading-normal">Trigger automatic high-priority notifications and push tickets to Lead tier if resolution target is breached.</p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={autoEscalateBreached}
                onChange={(e) => setAutoEscalateBreached(e.target.checked)}
                className="h-4 w-4 accent-emerald-500 rounded border-white/10 bg-slate-950"
              />
            </div>
          </div>
        </div>

        {/* Routing Algorithms & Team Directory */}
        <div className="p-6 rounded-2xl border border-white/5 bg-slate-900/20 space-y-5 backdrop-blur-md">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <Sliders className="h-4.5 w-4.5 text-emerald-400" /> Ticket Routing Algorithms & Team Directory
          </h3>

          <div className="space-y-6">
            <div>
              <label className="block text-[9px] font-extrabold uppercase tracking-wider text-slate-500 mb-2">Active Routing Protocol</label>
              <select
                value={routingAlgorithm}
                onChange={(e) => setRoutingAlgorithm(e.target.value)}
                className="w-full bg-slate-950 border border-slate-900 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500/50 hover:border-slate-850 cursor-pointer"
              >
                <option value="round-robin">Round Robin (Sequential dispatch)</option>
                <option value="load-balanced">Load Balanced (Distribute based on active workload capacity)</option>
                <option value="skill-based">Skill-Based Routing (Dispatch based on category matching)</option>
              </select>
            </div>

            {/* Team status roster */}
            <div className="space-y-3">
              <label className="block text-[9px] font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-slate-500" /> Support Team Workload Directory
              </label>

              <div className="bg-slate-950/60 border border-slate-900 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs leading-normal">
                  <thead>
                    <tr className="border-b border-slate-900 text-[8px] font-extrabold text-slate-500 uppercase tracking-wider bg-slate-950">
                      <th className="px-4 py-3">Agent Name</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3">Workplace Status</th>
                      <th className="px-4 py-3 text-right">Workload</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900/50 font-semibold">
                    {agents.map((agent) => (
                      <tr key={agent.id} className="hover:bg-slate-900/10">
                        <td className="px-4 py-3 text-white font-bold">{agent.name}</td>
                        <td className="px-4 py-3 text-slate-400">{agent.role}</td>
                        <td className="px-4 py-3">
                          <span className={`text-[8px] font-extrabold px-2 py-0.5 rounded-full border ${
                            agent.status === "Active"
                              ? "text-emerald-400 border-emerald-500/10 bg-emerald-500/5"
                              : agent.status === "Break"
                                ? "text-amber-450 border-amber-500/10 bg-amber-500/5"
                                : "text-slate-500 border-slate-900 bg-slate-950"
                          }`}>
                            {agent.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right text-slate-300 font-bold">{agent.workload} active</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Form Action */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-500 text-white text-xs font-bold rounded-xl shadow-lg active:scale-95 transition-all cursor-pointer hover:shadow-emerald-500/10 hover:brightness-105 border border-emerald-500/20"
          >
            Save Telemetry Configurations
          </button>
        </div>

      </form>
    </div>
  );
}
