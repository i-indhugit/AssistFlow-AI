"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getTickets } from "@/services/tickets";
import { useAuth } from "@/hooks/useAuth";
import { 
  Package, 
  Clock, 
  CheckCircle2, 
  Plus, 
  HelpCircle, 
  MessageSquare, 
  BookOpen, 
  Calendar, 
  ShieldCheck, 
  ChevronRight, 
  IndianRupee, 
  Award,
  Bell
} from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatIndianDate } from "@/lib/formatters";

export default function CustomerDashboardPage() {
  const { user } = useAuth();
  const router = useRouter();

  // Fetch tickets
  const { data: tickets = [], isLoading: isTicketsLoading } = useQuery({
    queryKey: ["tickets"],
    queryFn: getTickets,
  });

  const openTickets = tickets.filter(t => t.status === "open" || t.status === "in_progress");
  const resolvedTicketsCount = tickets.filter(t => t.status === "resolved" || t.status === "closed").length;

  // Mock Orders List
  const recentOrders = [
    { id: "54821", name: "AssistFlow Smart Hub Pro", date: "15/06/2026", status: "Shipped", price: "₹14,999" },
    { id: "54631", name: "Noise Cancelling Headphones", date: "12/05/2026", status: "Delivered", price: "₹16,499" }
  ];

  // Mock Notifications
  const notifications = [
    { id: 1, title: "Shipping Update 📦", message: "Order #54821 has departed local transit hub.", time: "2 hours ago" },
    { id: 2, title: "Warranty Registered ✅", message: "Your Smart Hub Pro warranty is now active.", time: "1 day ago" }
  ];

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto space-y-10">
      {/* Welcome & Glassmorphic Hero section */}
      <div className="relative rounded-3xl overflow-hidden border border-white/5 bg-slate-950/25 p-8 md:p-12 shadow-2xl backdrop-blur-xl flex flex-col items-center text-center">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[400px] h-[200px] bg-emerald-500/5 rounded-full blur-[100px] pointer-events-none" />
        
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-2 relative z-10"
        >
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white">
            Welcome back, {user?.full_name?.split(" ")[0] || "Priya"} 👋
          </h1>
          <p className="text-slate-400 text-xs max-w-lg mx-auto leading-relaxed">
            Welcome to your customer portal. Search official guidelines, track orders, or consult our automated AI assistant.
          </p>
        </motion.div>

        {/* Search quick bar linking to Help Center */}
        <div className="mt-8 w-full max-w-lg relative z-10">
          <div className="relative">
            <input
              type="text"
              placeholder="Search help articles (e.g., refund policy)..."
              onClick={() => router.push("/app/help-center")}
              className="w-full bg-slate-950/80 border border-white/10 hover:border-emerald-500/35 rounded-2xl py-3.5 pl-12 pr-4 text-xs text-white placeholder-slate-600 focus:outline-none transition-all cursor-pointer shadow-lg"
              readOnly
            />
            <HelpCircle className="absolute left-4.5 top-4.5 h-4.5 w-4.5 text-slate-600" />
            <button
              onClick={() => router.push("/app/help-center")}
              className="absolute right-2 top-2 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold rounded-lg shadow-md transition-all cursor-pointer"
            >
              Search
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 justify-center mt-6 text-[9px] text-slate-500 font-bold tracking-wide relative z-10">
          <span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-emerald-500" /> Secure Sandbox</span>
          <span className="flex items-center gap-1.5"><Clock className="h-4 w-4 text-emerald-400" /> 24/7 AI Resolution</span>
          <span className="flex items-center gap-1.5"><BookOpen className="h-4 w-4 text-cyan-400" /> Grounded Policies</span>
        </div>
      </div>

      {/* Account Status Grid */}
      <div className="space-y-4">
        <h3 className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest px-1">My Account Status</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Subscription Cost", val: "₹999/month", icon: Calendar, color: "text-emerald-400 bg-emerald-500/5" },
            { label: "Reward Points Value", val: "₹1,250 (1,250 pts)", icon: Award, color: "text-indigo-400 bg-indigo-500/5" },
            { label: "Refund Value", val: "₹2,499", icon: IndianRupee, color: "text-amber-400 bg-amber-500/5" },
            { label: "Warranty Claims", val: "1 Active Claim", icon: ShieldCheck, color: "text-cyan-400 bg-cyan-500/5" }
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="p-5 rounded-2xl border border-white/5 bg-slate-950/20 flex flex-col justify-between h-28 backdrop-blur-md"
              >
                <div className="h-8 w-8 rounded-lg flex items-center justify-center border border-white/5 bg-slate-950/80">
                  <Icon className="h-4.5 w-4.5 text-slate-400" />
                </div>
                <div>
                  <h4 className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider leading-none">{item.label}</h4>
                  <p className="text-xs font-bold text-white mt-1.5 leading-snug">{item.val}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Grid: Orders, Tickets, Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Recent Orders & Tickets (8 Cols) */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Recent Orders Card */}
          <div className="space-y-4">
            <div className="flex justify-between items-center px-1">
              <h3 className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">My Recent Orders</h3>
            </div>
            <div className="space-y-3">
              {recentOrders.map((order) => (
                <div 
                  key={order.id} 
                  className="p-5 bg-slate-950/20 border border-white/5 rounded-2xl flex items-center justify-between hover:border-slate-800 transition-all duration-300 backdrop-blur-md"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="h-10 w-10 bg-slate-950/80 border border-white/5 rounded-xl flex items-center justify-center text-indigo-400 shrink-0">
                      <Package className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 text-xs">
                      <h4 className="font-bold text-white">Order #{order.id}</h4>
                      <p className="text-slate-500 mt-0.5 font-semibold">{order.name}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0 flex items-center gap-4">
                    <div className="text-xs">
                      <span className={`text-[9px] px-2 py-0.5 font-bold rounded-md border ${
                        order.status === "Shipped" 
                          ? "text-cyan-400 bg-cyan-500/5 border-cyan-500/20" 
                          : "text-emerald-400 bg-emerald-500/5 border-emerald-500/20"
                      }`}>
                        {order.status}
                      </span>
                      <p className="text-[10px] font-bold text-slate-400 mt-2">{order.price}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Support Tickets Card */}
          <div className="space-y-4">
            <div className="flex justify-between items-center px-1">
              <h3 className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">My Support Tickets</h3>
              <Link
                href="/app/tickets"
                className="text-[10px] text-emerald-400 hover:text-emerald-300 font-extrabold flex items-center gap-1 cursor-pointer"
              >
                <span>Manage Tickets</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="space-y-3">
              {isTicketsLoading ? (
                <div className="p-8 border border-white/5 bg-slate-950/20 rounded-2xl flex items-center justify-center gap-2 text-xs text-slate-550">
                  <Clock className="h-4 w-4 animate-spin text-emerald-500" />
                  <span>Loading support tickets...</span>
                </div>
              ) : tickets.length === 0 ? (
                <div className="p-8 border border-dashed border-white/5 bg-slate-950/20 rounded-2xl text-center text-xs text-slate-600 space-y-3 backdrop-blur-md">
                  <p>No active support tickets registered.</p>
                  <button
                    onClick={() => router.push("/app/tickets")}
                    className="px-4 py-2 bg-emerald-600/10 hover:bg-emerald-650/20 text-emerald-400 text-[10px] border border-emerald-500/20 font-bold rounded-lg transition-all cursor-pointer"
                  >
                    Raise a ticket
                  </button>
                </div>
              ) : (
                tickets.slice(0, 2).map((t) => (
                  <div 
                    key={t.id} 
                    className="p-5 bg-slate-950/20 border border-white/5 rounded-2xl flex items-center justify-between hover:border-slate-800 transition-all duration-300 cursor-pointer backdrop-blur-md"
                    onClick={() => router.push("/app/tickets")}
                  >
                    <div className="min-w-0 text-xs">
                      <h4 className="font-bold text-white truncate leading-snug">{t.title}</h4>
                      <span className="text-[10px] text-slate-550 mt-1 font-semibold flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        Opened {formatIndianDate(t.created_at)}
                      </span>
                    </div>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md border shrink-0 capitalize ${
                      t.status === "open"
                        ? "text-blue-400 bg-blue-500/5 border-blue-500/20"
                        : t.status === "in_progress"
                        ? "text-orange-400 bg-orange-500/5 border-orange-500/20"
                        : "text-emerald-400 bg-emerald-500/5 border-emerald-500/20"
                    }`}>
                      {t.status.replace("_", " ")}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

        {/* Right Side: Live Updates & Notifications (4 Cols) */}
        <div className="lg:col-span-4 space-y-4">
          <h3 className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest px-1">Live Updates</h3>
          
          <div className="bg-slate-900/20 border border-white/5 rounded-2xl p-5 space-y-4 backdrop-blur-md h-96 overflow-y-auto">
            {notifications.map((noti) => (
              <div key={noti.id} className="p-3 bg-slate-950/40 border border-white/5 rounded-xl space-y-1.5">
                <div className="flex justify-between items-start">
                  <span className="text-[10px] font-bold text-white">{noti.title}</span>
                  <span className="text-[8px] text-slate-500 font-semibold">{noti.time}</span>
                </div>
                <p className="text-[10px] text-slate-400 leading-normal font-medium">{noti.message}</p>
              </div>
            ))}

            <div className="p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-xl text-[10px] text-slate-400 leading-relaxed font-semibold">
              <span className="text-white block font-bold mb-1">Support Update:</span>
              Our response SLA is currently operating within standard windows. Standard tickets will receive replies within 4 hours.
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
