"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { getTickets } from "@/services/tickets";
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend,
  Cell
} from "recharts";
import { 
  ShoppingBag, 
  Gift, 
  Sparkles, 
  ShieldCheck, 
  Clock, 
  ThumbsUp,
  CreditCard,
  History,
  ShieldAlert
} from "lucide-react";

const COLORS = ["#10b981", "#3b82f6", "#8b5cf6"]; // Emerald, Blue, Purple

interface TooltipPayloadItem {
  name: string;
  value: string | number;
  color?: string;
  fill?: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
}

const CustomTooltip = ({ active, payload, label }: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-950/90 border border-slate-900 px-4 py-3 rounded-xl shadow-2xl backdrop-blur-md">
        <p className="text-xs font-semibold text-slate-400 mb-1.5">{label}</p>
        <div className="space-y-1">
          {payload.map((p, idx) => (
            <p key={idx} className="text-xs font-semibold" style={{ color: p.color || p.fill }}>
              {p.name}: <span className="text-white ml-1">{p.value}</span>
            </p>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

// Simulated customer datasets
const ordersOverTimeData = [
  { month: "Jan", orders: 1 },
  { month: "Feb", orders: 3 },
  { month: "Mar", orders: 2 },
  { month: "Apr", orders: 4 },
  { month: "May", orders: 1 },
  { month: "Jun", orders: 2 },
];

const categoryData = [
  { name: "Smart Devices", value: 8, color: "#10b981" },
  { name: "Cables & Power", value: 6, color: "#3b82f6" },
  { name: "Accessories", value: 4, color: "#8b5cf6" },
];

const rewardPointsData = [
  { month: "Jan", points: 200 },
  { month: "Feb", points: 800 },
  { month: "Mar", points: 1200 },
  { month: "Apr", points: 1900 },
  { month: "May", points: 2100 },
  { month: "Jun", points: 2450 },
];

export default function AnalyticsDashboard() {
  const { data: tickets = [] } = useQuery({
    queryKey: ["tickets"],
    queryFn: getTickets,
  });

  // Calculate ticket counts based on real DB values
  const openCount = tickets.filter(t => t.status === "open" || t.status === "in_progress").length;
  const resolvedCount = tickets.filter(t => t.status === "resolved").length;
  const closedCount = tickets.filter(t => t.status === "closed").length;

  const ticketStatusData = [
    { status: "Open / In Progress", count: openCount || 1, fill: "#f59e0b" }, // Fallback to 1 for visual preview if empty
    { status: "Resolved", count: resolvedCount || 4, fill: "#10b981" },
    { status: "Closed", count: closedCount || 0, fill: "#64748b" }
  ];

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
          My Relationship Analytics
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Review your purchase volume history, collected reward points, and support resolution statistics.
        </p>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Metric 1 */}
        <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 relative overflow-hidden group hover:border-slate-800 transition-all">
          <div className="absolute top-0 right-0 w-20 h-20 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />
          <div className="h-10 w-10 bg-indigo-500/10 text-indigo-400 rounded-xl flex items-center justify-center mb-4">
            <ShoppingBag className="h-5 w-5" />
          </div>
          <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Orders This Year</p>
          <h3 className="text-2xl font-bold text-white mt-2">12</h3>
        </div>

        {/* Metric 2 */}
        <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 relative overflow-hidden group hover:border-slate-800 transition-all">
          <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />
          <div className="h-10 w-10 bg-emerald-500/10 text-emerald-400 rounded-xl flex items-center justify-center mb-4">
            <Sparkles className="h-5 w-5" />
          </div>
          <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Money Saved</p>
          <h3 className="text-2xl font-bold text-white mt-2">₹14,999</h3>
        </div>

        {/* Metric 3 */}
        <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 relative overflow-hidden group hover:border-slate-800 transition-all">
          <div className="absolute top-0 right-0 w-20 h-20 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />
          <div className="h-10 w-10 bg-amber-500/10 text-amber-400 rounded-xl flex items-center justify-center mb-4">
            <Gift className="h-5 w-5" />
          </div>
          <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Reward Points Earned</p>
          <h3 className="text-2xl font-bold text-white mt-2">2,450</h3>
        </div>

        {/* Metric 4 */}
        <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 relative overflow-hidden group hover:border-slate-800 transition-all">
          <div className="absolute top-0 right-0 w-20 h-20 bg-purple-500/5 rounded-full blur-2xl pointer-events-none" />
          <div className="h-10 w-10 bg-purple-500/10 text-purple-400 rounded-xl flex items-center justify-center mb-4">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Products Purchased</p>
          <h3 className="text-2xl font-bold text-white mt-2">18</h3>
        </div>
      </div>

      {/* Grid: Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Chart 1: Orders Over Time - 2 Columns */}
        <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl lg:col-span-2 space-y-6">
          <div>
            <h3 className="text-sm font-bold text-white">Orders Over Time</h3>
            <p className="text-slate-500 text-xs mt-0.5">Tracking your completed monthly orders</p>
          </div>

          <div className="h-80 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={ordersOverTimeData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorOrders" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#111827" />
                <XAxis dataKey="month" stroke="#475569" tickLine={false} />
                <YAxis stroke="#475569" tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area 
                  type="monotone" 
                  dataKey="orders" 
                  name="Orders Count"
                  stroke="#3b82f6" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorOrders)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Purchases by Category - 1 Column */}
        <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl space-y-6">
          <div>
            <h3 className="text-sm font-bold text-white">Purchases by Category</h3>
            <p className="text-slate-500 text-xs mt-0.5">Distribution of purchased product categories</p>
          </div>

          <div className="h-80 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#111827" />
                <XAxis dataKey="name" stroke="#475569" tickLine={false} tick={{ fontSize: 10 }} />
                <YAxis stroke="#475569" tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" name="Products" radius={[6, 6, 0, 0]}>
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Reward Points Earned - 2 Columns */}
        <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl lg:col-span-2 space-y-6">
          <div>
            <h3 className="text-sm font-bold text-white">Reward Points Balance</h3>
            <p className="text-slate-500 text-xs mt-0.5">Aggregate loyalty reward points accrued over past 6 months</p>
          </div>

          <div className="h-80 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={rewardPointsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorPoints" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#111827" />
                <XAxis dataKey="month" stroke="#475569" tickLine={false} />
                <YAxis stroke="#475569" tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area 
                  type="monotone" 
                  dataKey="points" 
                  name="Loyalty Points"
                  stroke="#10b981" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorPoints)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Support Request Status - 1 Column */}
        <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl space-y-6">
          <div>
            <h3 className="text-sm font-bold text-white">Support Tickets Status</h3>
            <p className="text-slate-500 text-xs mt-0.5">Lifecycle of raised ticket events</p>
          </div>

          <div className="h-80 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ticketStatusData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#111827" />
                <XAxis dataKey="status" stroke="#475569" tickLine={false} tick={{ fontSize: 9 }} />
                <YAxis stroke="#475569" tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" name="Tickets Count" radius={[6, 6, 0, 0]}>
                  {ticketStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Subscription & Warranty Coverage Section */}
      <div className="grid md:grid-cols-2 gap-8 pt-4">
        {/* Subscriptions Ledger */}
        <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-900 pb-3">
            <CreditCard className="h-5 w-5 text-indigo-400" />
            <h3 className="text-sm font-bold text-white">Active Subscriptions</h3>
          </div>
          <div className="space-y-3">
            <div className="p-4 bg-slate-950/80 border border-slate-900 rounded-xl flex items-center justify-between text-xs">
              <div>
                <p className="font-bold text-white">Premium Level Subscription</p>
                <p className="text-slate-500 text-[10px] mt-0.5">Renews in 18 days • ₹999/month</p>
              </div>
              <span className="px-2.5 py-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
                Active
              </span>
            </div>
            <div className="p-4 bg-slate-950/80 border border-slate-900 rounded-xl flex items-center justify-between text-xs">
              <div>
                <p className="font-bold text-white">Secure Cloud Sync</p>
                <p className="text-slate-500 text-[10px] mt-0.5">Renews in 12 days • ₹249/month</p>
              </div>
              <span className="px-2.5 py-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
                Active
              </span>
            </div>
          </div>
        </div>

        {/* Warranties Ledger */}
        <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-900 pb-3">
            <ShieldCheck className="h-5 w-5 text-emerald-400" />
            <h3 className="text-sm font-bold text-white">Warranty Coverage</h3>
          </div>
          <div className="space-y-3">
            <div className="p-4 bg-slate-950/80 border border-slate-900 rounded-xl flex items-center justify-between text-xs">
              <div>
                <p className="font-bold text-white">AssistFlow Smart Hub Pro</p>
                <p className="text-slate-500 text-[10px] mt-0.5">Order #54821 • Covered until Jun 2027</p>
              </div>
              <span className="px-2.5 py-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center gap-1">
                Active
              </span>
            </div>
            <div className="p-4 bg-slate-950/80 border border-slate-900 rounded-xl flex items-center justify-between text-xs opacity-50">
              <div>
                <p className="font-bold text-white">Legacy Bluetooth Gateway</p>
                <p className="text-slate-500 text-[10px] mt-0.5">Order #22819 • Expired Dec 2025</p>
              </div>
              <span className="px-2.5 py-1 text-[10px] font-bold text-slate-400 bg-slate-500/10 border border-slate-500/20 rounded-full flex items-center gap-1">
                Expired
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
