"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/services/api";
import { useAuth } from "@/hooks/useAuth";
import { 
  Users, 
  Ticket as TicketIcon, 
  CheckCircle2, 
  TrendingUp, 
  Database, 
  Smile, 
  Activity,
  RefreshCw
} from "lucide-react";
import { 
  AreaChart, 
  Area, 
  ResponsiveContainer, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid,
  Legend
} from "recharts";

interface ActivityEvent {
  id: string;
  type: string;
  title: string;
  description: string;
  created_at: string;
}

export default function AdminDashboardPage() {
  const { user } = useAuth();
  // 1. Fetch Global Command Center Metrics
  const { data: stats, isLoading: isStatsLoading } = useQuery({
    queryKey: ["admin_stats"],
    queryFn: async () => {
      const res = await api.get("/api/analytics/admin/overview");
      return res.data;
    },
    refetchInterval: 10000 // Refresh stats every 10s
  });

  // 2. Fetch Live Activity Feed
  const { data: activities = [], isLoading: isActivityLoading } = useQuery({
    queryKey: ["admin_activity"],
    queryFn: async () => {
      const res = await api.get("/api/analytics/admin/activity");
      return res.data;
    },
    refetchInterval: 8000 // Refresh live feed every 8s
  });

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "ticket_created": return <TicketIcon className="h-4 w-4 text-blue-450" />;
      case "ticket_resolved": return <CheckCircle2 className="h-4 w-4 text-emerald-450" />;
      case "kb_updated": return <Database className="h-4 w-4 text-indigo-455" />;
      default: return <Smile className="h-4 w-4 text-cyan-450" />;
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8 text-white">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-900 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
            Operations Command Center
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Real-time dashboard telemetry, ticket routing loads, and system-wide RAG indicators.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="h-2 w-2 rounded-full bg-green-500 animate-ping" />
          <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Sync Active</span>
        </div>
      </div>

      {/* Stats KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-6">
        {[
          { label: "Total Customers", val: stats?.total_customers ?? "—", icon: Users, color: "text-blue-400 bg-blue-500/5" },
          { label: "Active Tickets", val: stats?.active_tickets ?? "—", icon: TicketIcon, color: "text-amber-400 bg-amber-500/5" },
          { label: "Resolved Tickets", val: stats?.resolved_tickets ?? "—", icon: CheckCircle2, color: "text-emerald-400 bg-emerald-500/5" },
          { label: "AI Auto-Success", val: isStatsLoading ? "—" : `${stats?.ai_response_success_rate}%`, icon: TrendingUp, color: "text-purple-400 bg-purple-500/5" },
          { label: "KB Coverage", val: isStatsLoading ? "—" : `${stats?.knowledge_base_coverage}%`, icon: Database, color: "text-indigo-400 bg-indigo-500/5" },
          { label: "CSAT Score", val: isStatsLoading ? "—" : `${stats?.customer_satisfaction_score}%`, icon: Smile, color: "text-cyan-400 bg-cyan-500/5" },
        ].map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div 
              key={idx}
              className="bg-slate-900/20 border border-slate-900 rounded-2xl p-4.5 hover:border-slate-800 transition-all flex flex-col justify-between h-28"
            >
              <div className="flex justify-between items-start">
                <span className="text-[9px] text-slate-500 font-extrabold uppercase tracking-wider leading-relaxed">{kpi.label}</span>
                <div className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 border border-white/5 ${kpi.color}`}>
                  <Icon className="h-3.5 w-3.5" />
                </div>
              </div>
              <h3 className="text-xl font-extrabold text-white tracking-tight mt-3">{kpi.val}</h3>
            </div>
          );
        })}
      </div>

      {/* Live Charts and Timeline Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Chart Column - 8 Columns */}
        <div className="lg:col-span-8 bg-slate-900/20 border border-slate-900 rounded-2xl p-6 flex flex-col justify-between min-h-[350px]">
          <div>
            <h3 className="text-xs font-bold text-slate-350 uppercase tracking-wider pb-1">Ticket Volumes & Resolution Trends</h3>
            <p className="text-[10px] text-slate-500">Chronological support load for the past 7 days</p>
          </div>
          
          <div className="h-64 mt-6 w-full">
            {stats?.daily_trends && stats.daily_trends.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.daily_trends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorCreated" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorResolved" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" stroke="#64748b" fontSize={9} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={9} tickLine={false} />
                  <Tooltip contentStyle={{ background: "#020617", border: "1px solid #1e293b", borderRadius: "12px", fontSize: "11px", color: "#f8fafc" }} />
                  <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: "10px", fontWeight: "bold" }} />
                  <Area name="New Tickets" type="monotone" dataKey="created" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorCreated)" />
                  <Area name="Resolved Tickets" type="monotone" dataKey="resolved" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorResolved)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-650">No chart data available.</div>
            )}
          </div>
        </div>

        {/* Live Activity Feed - 4 Columns */}
        <div className="lg:col-span-4 bg-slate-900/20 border border-slate-900 rounded-2xl p-6 flex flex-col justify-between h-[350px] overflow-hidden">
          <div className="border-b border-slate-900 pb-3">
            <h3 className="text-xs font-bold text-slate-350 uppercase tracking-wider">Live System Activity Feed</h3>
            <p className="text-[10px] text-slate-500 mt-0.5">Real-time operation updates</p>
          </div>

          <div className="flex-1 overflow-y-auto mt-4 pr-1 space-y-4">
            {isActivityLoading ? (
              <div className="p-8 text-center text-xs text-slate-550 flex items-center justify-center gap-2">
                <RefreshCw className="h-4 w-4 animate-spin" /> Loading feed...
              </div>
            ) : activities.length === 0 ? (
              <div className="text-center p-8 text-xs text-slate-700 italic">No events logged yet.</div>
            ) : (
              activities.map((act: ActivityEvent, idx: number) => (
                <div key={act.id || idx} className="flex gap-3 text-xs leading-normal relative group">
                  <div className="h-7 w-7 rounded-lg bg-slate-950 border border-slate-900 flex items-center justify-center shrink-0 relative z-10">
                    {getActivityIcon(act.type)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between items-baseline gap-2">
                      <p className="font-bold text-white truncate">{act.title}</p>
                      <span className="text-[8px] text-slate-550 font-bold shrink-0">
                        {act.created_at ? new Date(act.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Recently"}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-550 mt-0.5 leading-snug truncate" title={act.description}>{act.description}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* Permission Debug Panel */}
      <div className="bg-slate-900/20 border border-slate-900 rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl bg-indigo-500/5 pointer-events-none" />
        <div className="border-b border-slate-900 pb-3 flex justify-between items-center">
          <div>
            <h3 className="text-xs font-bold text-slate-350 uppercase tracking-wider">Security & Permissions Debug Panel</h3>
            <p className="text-[10px] text-slate-500 mt-0.5">Active session telemetry for role verification</p>
          </div>
          <span className="text-[9px] bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-900 text-slate-400 font-extrabold uppercase tracking-widest">
            AF Guard v1.2
          </span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mt-6">
          <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-900">
            <span className="text-[9px] text-slate-500 font-extrabold uppercase tracking-wider block mb-1">Authenticated User</span>
            <span className="text-xs font-bold text-white block truncate">{user?.email || "indhu.priya@assistflow.ai"}</span>
          </div>
          <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-900">
            <span className="text-[9px] text-slate-500 font-extrabold uppercase tracking-wider block mb-1">Active Role</span>
            <span className="text-xs font-bold text-indigo-400 block">{user?.role === "super_admin" ? "Super Admin" : user?.role === "admin" ? "Admin" : "Customer"}</span>
          </div>
          <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-900 flex items-center justify-between">
            <div>
              <span className="text-[9px] text-slate-500 font-extrabold uppercase tracking-wider block mb-1">Knowledge Base Access</span>
              <span className="text-xs font-bold text-emerald-400 block">Granted</span>
            </div>
            <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
          </div>
          <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-900 flex items-center justify-between">
            <div>
              <span className="text-[9px] text-slate-500 font-extrabold uppercase tracking-wider block mb-1">Training Access</span>
              <span className="text-xs font-bold text-emerald-400 block">Granted</span>
            </div>
            <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
          </div>
          <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-900 flex items-center justify-between">
            <div>
              <span className="text-[9px] text-slate-500 font-extrabold uppercase tracking-wider block mb-1">Document Management</span>
              <span className="text-xs font-bold text-emerald-400 block">Granted</span>
            </div>
            <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
          </div>
        </div>
      </div>

    </div>
  );
}
