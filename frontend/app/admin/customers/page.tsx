"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/services/api";
import CustomerPulse from "@/components/CustomerPulse";
import { formatIndianRupees, formatIndianDate } from "@/lib/formatters";
import { 
  Search, 
  Users, 
  DollarSign, 
  Smile, 
  Clock, 
  X, 
  Calendar, 
  Package, 
  Ticket as TicketIcon,
  ShieldCheck,
  TrendingUp,
  ChevronRight,
  Info
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface CustomerOrder {
  id: string;
  date: string;
  total: number;
  status: string;
}

interface CustomerTicketHistory {
  id: string;
  title: string;
  status: string;
  priority: string;
  created_at: string;
}

interface CustomerProfile {
  id: string;
  name: string;
  email: string;
  active_tickets_count: number;
  satisfaction_score: number;
  lifetime_value: number;
  risk_level: string;
  created_at: string;
  orders: CustomerOrder[];
  tickets_history: CustomerTicketHistory[];
}

export default function AdminCustomersPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);

  // 1. Fetch CRM Customers List
  const { data: customers = [], isLoading: isCustomersLoading } = useQuery({
    queryKey: ["admin_customers"],
    queryFn: async () => {
      const res = await api.get("/api/analytics/admin/customers");
      return res.data;
    }
  });

  const selectedCustomer = customers.find((c: CustomerProfile) => c.id === selectedCustomerId);

  // Filter CRM Customers
  const filteredCustomers = customers.filter((c: CustomerProfile) => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Health Score helper
  const getHealthColor = (score: number) => {
    if (score >= 90) return "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
    if (score >= 75) return "text-blue-400 bg-blue-500/10 border-blue-500/20";
    return "text-red-400 bg-red-500/10 border-red-500/20";
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case "Happy": return "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
      case "At Risk": return "text-amber-400 bg-amber-500/10 border-amber-500/20";
      default: return "text-red-400 bg-red-500/10 border-red-500/20 animate-pulse";
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8 text-white">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
          Customer Database (CRM)
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Monitor customer activity logs, review lifetime values, and access support histories.
        </p>
      </div>

      {/* Telemetry Widgets */}
      <CustomerPulse openTicketsCount={customers.reduce((acc: number, cur: CustomerProfile) => acc + (cur.active_tickets_count || 0), 0)} />

      {/* Filter and Table Section */}
      <div className="bg-slate-900/20 border border-slate-900 rounded-2xl p-6 space-y-6 backdrop-blur-xl">
        <div className="flex justify-between items-center gap-4">
          <div className="relative w-full max-w-xs">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name or email..."
              className="w-full bg-slate-950 border border-slate-900 focus:border-indigo-500/50 hover:border-slate-850 rounded-xl py-2 pl-9 pr-4 text-xs text-white placeholder-slate-650 focus:outline-none"
            />
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-600" />
          </div>
          <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider">
            Directory Size: {filteredCustomers.length} Records
          </span>
        </div>

        {/* Directory Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-900 bg-slate-950/20">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-900 text-[9px] text-slate-500 font-extrabold uppercase tracking-wider bg-slate-950/20">
                <th className="p-4">Customer Details</th>
                <th className="p-4">Customer Health</th>
                <th className="p-4">Active Cases</th>
                <th className="p-4">Satisfaction CSAT</th>
                <th className="p-4">Lifetime Value</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {isCustomersLoading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500 font-semibold">
                    <Clock className="h-5 w-5 animate-spin mx-auto text-indigo-500 mb-2" />
                    Loading database profiles...
                  </td>
                </tr>
              ) : filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-700 italic">
                    No matching customer records found.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((cust: CustomerProfile) => {
                  const healthScore = Math.max(60, 98 - (cust.active_tickets_count || 0) * 8);
                  return (
                    <tr 
                      key={cust.id} 
                      className="border-b border-slate-900/40 hover:bg-slate-900/10 transition-colors"
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-lg bg-indigo-950 border border-indigo-500/25 flex items-center justify-center font-bold text-indigo-400">
                            {cust.name[0].toUpperCase()}
                          </div>
                          <div>
                            <p className="font-bold text-white leading-normal">{cust.name}</p>
                            <p className="text-[10px] text-slate-500 font-semibold">{cust.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`text-[9px] px-2 py-0.5 font-bold rounded border ${getHealthColor(healthScore)}`}>
                          Health {healthScore}%
                        </span>
                      </td>
                      <td className="p-4 font-mono font-bold text-slate-300">
                        {cust.active_tickets_count || 0} open
                      </td>
                      <td className="p-4 text-slate-400 font-semibold flex items-center gap-1.5">
                        <Smile className="h-4 w-4 text-green-400" />
                        {cust.satisfaction_score || 95}%
                      </td>
                      <td className="p-4 font-bold text-emerald-400">
                        {cust.lifetime_value ? formatIndianRupees(cust.lifetime_value) : "₹0"}
                      </td>
                      <td className="p-4 text-right">
                        <button 
                          onClick={() => setSelectedCustomerId(cust.id)}
                          className="px-3.5 py-1.5 bg-slate-950 border border-slate-850 hover:border-slate-800 text-[10px] font-bold text-indigo-400 rounded-lg transition-colors cursor-pointer"
                        >
                          Intelligence Detail
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Detailed Sliding Drawer */}
      <AnimatePresence>
        {selectedCustomerId && selectedCustomer && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs z-45"
              onClick={() => setSelectedCustomerId(null)}
            />

            {/* Drawer */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-lg bg-slate-950 border-l border-slate-900 z-50 flex flex-col overflow-y-auto"
            >
              {/* Drawer Header */}
              <header className="p-6 border-b border-slate-900 flex justify-between items-center bg-slate-900/10 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-gradient-to-tr from-emerald-500 to-teal-500 flex items-center justify-center font-bold text-white text-md">
                    {selectedCustomer.name[0].toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white">{selectedCustomer.name}</h3>
                    <p className="text-[10px] text-slate-500 mt-0.5">{selectedCustomer.email}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedCustomerId(null)}
                  className="h-8 w-8 rounded-lg hover:bg-slate-900 border border-transparent hover:border-slate-850 flex items-center justify-center text-slate-400 hover:text-white transition-all"
                >
                  <X className="h-4 w-4" />
                </button>
              </header>

              {/* Drawer Content */}
              <div className="p-6 space-y-6 flex-1 text-xs">
                
                {/* Section: Telemetry summary */}
                <div className="p-4 bg-slate-900/20 border border-slate-900 rounded-xl space-y-4">
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Telemetry Overview</h4>
                  <div className="grid grid-cols-2 gap-4 text-xs font-bold">
                    <div className="p-3 bg-slate-950/40 border border-slate-900 rounded-xl">
                      <span className="text-[8px] text-slate-500 block uppercase">Satisfaction (CSAT)</span>
                      <span className="text-sm font-extrabold text-white mt-1.5 block">{selectedCustomer.satisfaction_score}%</span>
                    </div>
                    <div className="p-3 bg-slate-950/40 border border-slate-900 rounded-xl">
                      <span className="text-[8px] text-slate-500 block uppercase">Lifetime Value (LTV)</span>
                      <span className="text-sm font-extrabold text-emerald-400 mt-1.5 block">{selectedCustomer.lifetime_value ? formatIndianRupees(selectedCustomer.lifetime_value) : "₹0"}</span>
                    </div>
                    <div className="p-3 bg-slate-950/40 border border-slate-900 rounded-xl">
                      <span className="text-[8px] text-slate-500 block uppercase">CRM Status Risk</span>
                      <span className={`text-[10px] px-2 py-0.5 font-bold rounded border inline-block mt-2 ${getRiskColor(selectedCustomer.risk_level)}`}>
                        {selectedCustomer.risk_level}
                      </span>
                    </div>
                    <div className="p-3 bg-slate-950/40 border border-slate-900 rounded-xl">
                      <span className="text-[8px] text-slate-500 block uppercase">Registration Date</span>
                      <span className="text-[10px] font-bold text-white mt-2 block">
                        {selectedCustomer.created_at ? formatIndianDate(selectedCustomer.created_at) : "18/06/2026"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Section: Order History */}
                <div className="space-y-3">
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Package className="h-4 w-4 text-indigo-400" /> Purchase Orders ({selectedCustomer.orders?.length || 0})
                  </h4>
                  <div className="space-y-2">
                    {selectedCustomer.orders?.map((ord: CustomerOrder) => (
                      <div key={ord.id} className="p-3.5 bg-slate-900/20 border border-slate-900 rounded-xl flex items-center justify-between">
                        <div>
                          <p className="font-bold">Order #{ord.id}</p>
                          <p className="text-[10px] text-slate-500 mt-0.5 font-semibold">Date: {ord.date}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-emerald-400">{ord.total ? formatIndianRupees(ord.total) : "₹0"}</p>
                          <span className="text-[8px] px-1.5 py-0.25 font-bold rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 inline-block mt-1">
                            {ord.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Section: Support Ticket History */}
                <div className="space-y-3">
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <TicketIcon className="h-4 w-4 text-indigo-400" /> Support Log Queue ({selectedCustomer.tickets_history?.length || 0})
                  </h4>
                  <div className="space-y-2">
                    {selectedCustomer.tickets_history?.map((t: CustomerTicketHistory) => (
                      <div key={t.id} className="p-3.5 bg-slate-900/20 border border-slate-900 rounded-xl space-y-2.5">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="font-mono text-[9px] text-slate-600 block">#{t.id.substring(0, 8)}</span>
                            <p className="font-bold text-white truncate mt-0.5 max-w-[250px]">{t.title}</p>
                          </div>
                          <span className={`text-[9px] font-bold px-1.5 py-0.25 rounded border uppercase shrink-0 ${
                            t.status === "open"
                              ? "text-blue-400 bg-blue-500/5 border-blue-500/20"
                              : t.status === "in_progress"
                              ? "text-orange-400 bg-orange-500/5 border-orange-500/20"
                              : "text-emerald-400 bg-emerald-500/5 border-emerald-500/20"
                          }`}>
                            {t.status}
                          </span>
                        </div>
                        <div className="flex justify-between items-center text-[9px] text-slate-550 border-t border-slate-900/50 pt-2">
                          <span>Priority: {t.priority}</span>
                          <span>Opened: {t.created_at ? formatIndianDate(t.created_at) : "Recent"}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
