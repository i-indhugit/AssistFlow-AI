"use client";

import React, { useState } from "react";
import { User, IndianRupee, Ticket, MessageSquare, Award, ArrowRight, Brain, ShoppingBag, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import CustomerJourney from "./CustomerJourney";

export interface CustomerNode {
  id: string;
  name: string;
  initials: string;
  sentiment: "happy" | "neutral" | "warning" | "critical";
  emoji: string;
  healthScore: number;
  milestone: number; // index in CustomerJourney (0-5)
  category: string;
  ltv: string;
  memberSince: string;
  orders: { date: string; amount: string; item: string }[];
  activeTicket?: { id: string; title: string; priority: string; desc: string };
  recentChats: { date: string; summary: string }[];
  feedback: string;
  aiRec: string;
  color: string;
}

const CUSTOMERS: CustomerNode[] = [
  {
    id: "priya",
    name: "Priya Sharma",
    initials: "PS",
    sentiment: "happy",
    emoji: "😊",
    healthScore: 95,
    milestone: 5,
    category: "VIP Platinum Enterprise",
    ltv: "₹2,69,999",
    memberSince: "Jan 2023",
    orders: [
      { date: "12/06/2026", amount: "₹99,999", item: "Enterprise Portal Upgrade" },
      { date: "05/03/2026", amount: "₹69,999", item: "Dev Ops Seat Subscriptions" }
    ],
    recentChats: [
      { date: "12/06/2026", summary: "Verify seat license expansion parameters" },
      { date: "18/05/2026", summary: "API SSO connection configuration guide" }
    ],
    feedback: "5/5 Stars - Awesome automated integration!",
    aiRec: "Customer has perfect satisfaction rating. Offer premium loyalty category upgrade & early-access beta feature options.",
    color: "#10B981" // emerald
  },
  {
    id: "rohan",
    name: "Rohan Gupta",
    initials: "RG",
    sentiment: "neutral",
    emoji: "😐",
    healthScore: 78,
    milestone: 3,
    category: "Startup Tier Partner",
    ltv: "₹69,999",
    memberSince: "Oct 2024",
    orders: [
      { date: "20/05/2026", amount: "₹34,999", item: "API Storage Expansion" },
      { date: "15/01/2026", amount: "₹35,000", item: "Standard Monthly Subscription" }
    ],
    recentChats: [
      { date: "05/06/2026", summary: "Inquire on webhook latency spikes during build cycles" }
    ],
    feedback: "4/5 Stars - Chatbot resolves FAQ quickly, but human help queue is slow.",
    aiRec: "Webhook latency inquiry logged. Pitch upgraded high-performance API pipeline tier with dedicated server channels.",
    color: "#6366F1" // indigo
  },
  {
    id: "ananya",
    name: "Ananya Reddy",
    initials: "AR",
    sentiment: "warning",
    emoji: "⚠️",
    healthScore: 52,
    milestone: 2,
    category: "SMB Monthly Business",
    ltv: "₹1,19,999",
    memberSince: "Feb 2025",
    orders: [
      { date: "18/04/2026", amount: "₹29,999", item: "Billing Core Connector Pack" },
      { date: "28/02/2026", amount: "₹90,000", item: "Annual Standard Workspace" }
    ],
    activeTicket: {
      id: "1047",
      title: "Payment gateway timeout errors",
      priority: "high",
      desc: "Getting 402 payment processor failures when users checkout. Critical checkout block."
    },
    recentChats: [
      { date: "17/06/2026", summary: "Billing timeout fail and API callback retry policy" }
    ],
    feedback: "N/A - Active billing integration ticket currently open.",
    aiRec: "High risk of subscription cancellation due to checkout integration failure. Escalate billing ticket immediately to high priority development queues.",
    color: "#F59E0B" // amber
  },
  {
    id: "arjun",
    name: "Arjun Kumar",
    initials: "AK",
    sentiment: "critical",
    emoji: "🔴",
    healthScore: 28,
    milestone: 2,
    category: "Personal License User",
    ltv: "₹18,500",
    memberSince: "Nov 2025",
    orders: [
      { date: "15/11/2025", amount: "₹18,500", item: "Personal Suite Core License" }
    ],
    activeTicket: {
      id: "1048",
      title: "Duplicate billing charge & refund delay",
      priority: "critical",
      desc: "Charged twice for subscription. Support bot said refund processed but bank has not received it for 10 days."
    },
    recentChats: [
      { date: "15/06/2026", summary: "Demanding cash refund and manual receipt validation" }
    ],
    feedback: "1/5 Stars - Support bot repeats same policy, need agent manual validation.",
    aiRec: "High risk churn alert. Duplicate payment error combined with SLA breach. Send manual apology email from support architect, trigger immediate refund, and credit ₹4,000 workspace voucher.",
    color: "#EF4444" // red
  }
];

interface CustomerMapProps {
  onInspectCustomer: (customerName: string, milestone: number) => void;
}

export default function CustomerMap({ onInspectCustomer }: CustomerMapProps) {
  const [selectedCust, setSelectedCust] = useState<CustomerNode | null>(null);

  const handleCustClick = (cust: CustomerNode) => {
    setSelectedCust(cust);
    onInspectCustomer(cust.name, cust.milestone);
  };

  // Node position coordinates on SVG canvas (width: 500, height: 320)
  const cX = 250;
  const cY = 160;

  // Nodes position offset
  const getPosition = (id: string) => {
    switch (id) {
      case "priya":   return { x: 90,  y: 70 };
      case "rohan":   return { x: 410, y: 70 };
      case "ananya":  return { x: 90,  y: 250 };
      case "arjun":   return { x: 410, y: 250 };
      default:        return { x: cX,  y: cY };
    }
  };

  return (
    <div className="rounded-2xl border p-6 h-full flex flex-col justify-between relative overflow-hidden backdrop-blur-md"
         style={{ background: "var(--card-bg)", borderColor: "var(--border)" }}>
      
      {/* Background glow */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="w-full flex items-center justify-between pb-4 border-b mb-4" style={{ borderColor: "var(--border)" }}>
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Customer Live Map</h3>
          <p className="text-[10px] text-slate-500 mt-0.5 font-semibold">Interactive node sync network</p>
        </div>
        <span className="text-[10px] text-emerald-400 font-extrabold uppercase tracking-widest bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full animate-pulse">
          Active Sync
        </span>
      </div>

      {/* Network Canvas */}
      <div className="relative w-full h-[320px] bg-slate-950/20 border border-slate-900 rounded-xl overflow-hidden flex items-center justify-center">
        
        {/* SVG connectors */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 500 320">
          {/* Pulsing connections */}
          {CUSTOMERS.map((cust) => {
            const pos = getPosition(cust.id);
            return (
              <g key={cust.id}>
                <line
                  x1={cX}
                  y1={cY}
                  x2={pos.x}
                  y2={pos.y}
                  stroke={cust.sentiment === "happy" ? "var(--success)" : cust.sentiment === "neutral" ? "var(--primary)" : cust.sentiment === "warning" ? "var(--warning)" : "var(--error)"}
                  strokeWidth="1.5"
                  strokeOpacity="0.25"
                  strokeDasharray="4"
                  className="animate-pulse"
                />
                <line
                  x1={cX}
                  y1={cY}
                  x2={pos.x}
                  y2={pos.y}
                  stroke={cust.color}
                  strokeWidth="1"
                  strokeOpacity="0.1"
                />
              </g>
            );
          })}
        </svg>

        {/* Central Core Triage Node */}
        <div 
          className="absolute h-16 w-16 rounded-full flex flex-col items-center justify-center text-center shadow-lg border pointer-events-none z-10"
          style={{
            left: `${cX - 32}px`,
            top: `${cY - 32}px`,
            background: "linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)",
            borderColor: "rgba(255,255,255,0.15)",
            boxShadow: "0 0 20px rgba(16,185,129,0.3)"
          }}
        >
          <Brain className="h-5 w-5 text-white animate-pulse" />
          <span className="text-[8px] font-extrabold uppercase text-white/80 tracking-wider mt-1">AssistFlow</span>
        </div>

        {/* Customer Nodes */}
        {CUSTOMERS.map((cust) => {
          const pos = getPosition(cust.id);
          const isSelected = selectedCust?.id === cust.id;
          
          return (
            <motion.button
              key={cust.id}
              whileHover={{ scale: 1.08 }}
              onClick={() => handleCustClick(cust)}
              className={`absolute h-12 w-12 rounded-full flex items-center justify-center border-2 transition-all cursor-pointer z-10 shadow-md ${
                isSelected 
                  ? "ring-4 ring-offset-2 ring-emerald-500 ring-offset-slate-950" 
                  : ""
              }`}
              style={{
                left: `${pos.x - 24}px`,
                top: `${pos.y - 24}px`,
                backgroundColor: "var(--card-bg)",
                borderColor: cust.color,
                boxShadow: isSelected ? `0 0 15px ${cust.color}` : `0 0 8px ${cust.color}15`
              }}
            >
              {/* Photo initials */}
              <span className="text-xs font-extrabold text-white">{cust.initials}</span>
              
              {/* Sentiment badge indicator */}
              <span className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full border border-slate-900 bg-slate-950 flex items-center justify-center text-[10px] shadow">
                {cust.emoji}
              </span>
            </motion.button>
          );
        })}

        {/* Nodes overlay label info (name + health) */}
        {CUSTOMERS.map((cust) => {
          const pos = getPosition(cust.id);
          return (
            <div
              key={cust.id}
              className="absolute pointer-events-none text-center"
              style={{
                left: `${pos.x - 50}px`,
                top: `${pos.y + 28}px`,
                width: "100px"
              }}
            >
              <p className="text-[10px] font-extrabold text-white truncate">{cust.name}</p>
              <p className="text-[8px] font-bold mt-0.5" style={{ color: cust.color }}>
                Health: {cust.healthScore}%
              </p>
            </div>
          );
        })}
      </div>

      <div className="w-full text-[9px] text-slate-500 font-bold border-t pt-4 mt-4" style={{ borderColor: "var(--border)" }}>
        Click any customer node to audit lifecycle & AI triggers.
      </div>

      {/* Slide-out detail drawer overlay */}
      <AnimatePresence>
        {selectedCust && (
          <motion.div
            initial={{ x: 380, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 380, opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 220 }}
            className="absolute top-0 right-0 bottom-0 w-80 bg-slate-950/95 border-l border-slate-800 shadow-2xl p-5 z-20 overflow-y-auto flex flex-col justify-between"
          >
            <div>
              {/* Drawer header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-900 mb-5">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{selectedCust.emoji}</span>
                  <div>
                    <h4 className="text-sm font-bold text-white leading-none">{selectedCust.name}</h4>
                    <span className="text-[8px] font-extrabold text-slate-500 uppercase tracking-widest mt-1 block">
                      {selectedCust.category}
                    </span>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedCust(null)}
                  className="h-7 w-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-950 transition-all border border-slate-900"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Profile Details */}
              <div className="space-y-4 text-xs">
                
                {/* Metrics */}
                <div className="grid grid-cols-2 gap-2 bg-slate-900/60 border border-slate-900 rounded-xl p-3">
                  <div>
                    <span className="text-slate-500 text-[8px] font-bold uppercase tracking-wider block">Lifetime Value</span>
                    <p className="font-extrabold text-white text-sm mt-0.5 flex items-center gap-0.5">
                      <IndianRupee className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                      {selectedCust.ltv}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[8px] font-bold uppercase tracking-wider block">Customer Health</span>
                    <p className="font-extrabold text-sm mt-0.5" style={{ color: selectedCust.color }}>
                      {selectedCust.healthScore}% {selectedCust.sentiment.toUpperCase()}
                    </p>
                  </div>
                </div>

                {/* Orders */}
                <div>
                  <h5 className="font-bold text-[10px] text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <ShoppingBag className="h-3.5 w-3.5 text-slate-500" />
                    <span>Purchase Ledger</span>
                  </h5>
                  <div className="space-y-1.5">
                    {selectedCust.orders.map((o, idx) => (
                      <div key={idx} className="bg-slate-900/40 border border-slate-900 rounded-lg p-2 flex items-center justify-between text-[10px]">
                        <div>
                          <p className="font-bold text-slate-200">{o.item}</p>
                          <p className="text-slate-500 mt-0.5">{o.date}</p>
                        </div>
                        <span className="font-extrabold text-white shrink-0">{o.amount}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Active Tickets */}
                {selectedCust.activeTicket ? (
                  <div>
                    <h5 className="font-bold text-[10px] text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Ticket className="h-3.5 w-3.5 text-slate-500" />
                      <span>Active Tickets</span>
                    </h5>
                    <div className="bg-slate-905 border border-red-500/20 bg-red-950/10 rounded-lg p-2.5 space-y-1.5">
                      <div className="flex justify-between items-center text-[9px] font-bold">
                        <span className="text-white">#{selectedCust.activeTicket.id} {selectedCust.activeTicket.title}</span>
                        <span className="bg-red-500/10 text-red-400 border border-red-500/20 px-1.5 py-0.5 rounded uppercase font-extrabold">
                          {selectedCust.activeTicket.priority}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 leading-normal">{selectedCust.activeTicket.desc}</p>
                    </div>
                  </div>
                ) : (
                  <div>
                    <h5 className="font-bold text-[10px] text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Ticket className="h-3.5 w-3.5 text-slate-500" />
                      <span>Active Tickets</span>
                    </h5>
                    <div className="bg-slate-900/20 border border-slate-900 rounded-lg p-3 text-center text-slate-500 text-[10px]">
                      No active triage tickets open.
                    </div>
                  </div>
                )}

                {/* AI recommendation */}
                <div className="bg-purple-950/10 border border-purple-500/20 rounded-xl p-3.5 space-y-2">
                  <span className="inline-flex items-center gap-1 text-[8px] font-extrabold text-purple-400 bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 rounded-full uppercase tracking-wider">
                    <Brain className="h-3 w-3" />
                    AI Action Blueprint
                  </span>
                  <p className="text-[10px] text-slate-300 leading-relaxed font-semibold">
                    {selectedCust.aiRec}
                  </p>
                </div>

              </div>
            </div>

            {/* Bottom cta */}
            <div className="border-t border-slate-900 pt-4 mt-4 flex gap-2">
              <button 
                onClick={() => setSelectedCust(null)}
                className="flex-1 py-2 rounded-lg border border-slate-900 text-[10px] font-bold text-slate-400 hover:text-white hover:bg-slate-900 transition-all"
              >
                Close Audit
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
