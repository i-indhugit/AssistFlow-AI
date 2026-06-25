"use client";

import React from "react";
import { useAuth } from "@/hooks/useAuth";
import { 
  User as UserIcon, 
  CreditCard, 
  Award, 
  Shield, 
  IndianRupee, 
  Calendar, 
  ChevronRight, 
  Download, 
  AlertCircle,
  MapPin
} from "lucide-react";
import { motion } from "framer-motion";
import { formatIndianDate } from "@/lib/formatters";

export default function CustomerAccountPage() {
  const { user } = useAuth();

  const billingHistory = [
    { id: "INV-8951", date: "12/06/2026", amount: "₹999", status: "Paid" },
    { id: "INV-8742", date: "12/05/2026", amount: "₹999", status: "Paid" },
    { id: "INV-8531", date: "12/04/2026", amount: "₹999", status: "Paid" }
  ];

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto space-y-8 text-white">
      {/* Page Title */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
          My Account
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Manage your subscription plans, view invoice history, and check membership rewards.
        </p>
      </div>

      {/* Grid: Profile and Membership Tiers */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        
        {/* Profile Details (7 columns) */}
        <div className="md:col-span-7 space-y-6">
          <div className="p-6 rounded-2xl border border-white/5 bg-slate-900/20 space-y-6 backdrop-blur-md">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <UserIcon className="h-4.5 w-4.5 text-emerald-400" /> Account Profile
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 bg-slate-950/40 border border-white/5 rounded-xl space-y-1">
                <span className="text-[9px] text-slate-500 font-extrabold uppercase">Full Name</span>
                <p className="font-bold text-white text-xs">{user?.full_name || "Customer Account"}</p>
              </div>
              <div className="p-3.5 bg-slate-950/40 border border-white/5 rounded-xl space-y-1">
                <span className="text-[9px] text-slate-500 font-extrabold uppercase">Email Address</span>
                <p className="font-bold text-white text-xs">{user?.email}</p>
              </div>
              <div className="p-3.5 bg-slate-950/40 border border-white/5 rounded-xl space-y-1">
                <span className="text-[9px] text-slate-500 font-extrabold uppercase">Account Role</span>
                <p className="font-bold text-emerald-400 text-xs capitalize">{user?.role}</p>
              </div>
              <div className="p-3.5 bg-slate-950/40 border border-white/5 rounded-xl space-y-1">
                <span className="text-[9px] text-slate-500 font-extrabold uppercase">Member Since</span>
                <p className="font-bold text-white text-xs">
                  {user?.created_at ? new Date(user.created_at).toLocaleDateString("en-US", { year: "numeric", month: "long" }) : "June 2026"}
                </p>
              </div>
            </div>
          </div>

          {/* Billing & Payment Cards */}
          <div className="p-6 rounded-2xl border border-white/5 bg-slate-900/20 space-y-4 backdrop-blur-md">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <CreditCard className="h-4.5 w-4.5 text-emerald-400" /> Saved Payment Method
            </h3>
            
            <div className="p-4 bg-slate-950/40 border border-white/5 rounded-xl flex items-center justify-between text-xs">
              <div className="flex items-center gap-3">
                <div className="h-9 w-12 bg-slate-900 border border-white/5 rounded flex items-center justify-center font-bold text-white text-[10px] uppercase">
                  RUPAY
                </div>
                <div>
                  <p className="font-bold">RuPay Debit Card ending in •••• 8821</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">Linked via UPI (PhonePe) • Default</p>
                </div>
              </div>
              <button className="text-[10px] font-bold text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer">
                Manage Payment Methods
              </button>
            </div>
          </div>

          {/* Billing Address (Indian Format) */}
          <div className="p-6 rounded-2xl border border-white/5 bg-slate-900/20 space-y-4 backdrop-blur-md">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <MapPin className="h-4.5 w-4.5 text-emerald-400" /> Localized Billing Address
            </h3>
            
            <div className="p-4 bg-slate-950/40 border border-white/5 rounded-xl text-xs space-y-2.5">
              <div className="grid grid-cols-2 gap-3 text-[11px] leading-normal text-slate-350">
                <div>
                  <span className="text-[9px] text-slate-500 font-extrabold uppercase block mb-0.5">House / Flat Number</span>
                  <span className="font-bold text-white">Flat 402, Sai Residency</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-500 font-extrabold uppercase block mb-0.5">Street</span>
                  <span className="font-bold text-white">12th Main Road, Sector 6</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-500 font-extrabold uppercase block mb-0.5">Area / Locality</span>
                  <span className="font-bold text-white">HSR Layout</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-500 font-extrabold uppercase block mb-0.5">City</span>
                  <span className="font-bold text-white">Bengaluru</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-500 font-extrabold uppercase block mb-0.5">District</span>
                  <span className="font-bold text-white">Bengaluru Urban</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-500 font-extrabold uppercase block mb-0.5">State</span>
                  <span className="font-bold text-white">Karnataka</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-500 font-extrabold uppercase block mb-0.5">PIN Code</span>
                  <span className="font-bold text-white font-mono">560102</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-500 font-extrabold uppercase block mb-0.5">Country</span>
                  <span className="font-bold text-white">India</span>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Membership Details & Rewards (5 columns) */}
        <div className="md:col-span-5 space-y-6">
          
          {/* Active Subscription Badge */}
          <div className="p-6 rounded-2xl border border-white/5 bg-slate-900/20 space-y-4 backdrop-blur-md">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <Award className="h-4.5 w-4.5 text-emerald-400" /> Active Membership
            </h3>
            
            <div className="space-y-3">
              <div className="flex items-baseline justify-between">
                <span className="text-lg font-extrabold text-white">Smart Hub Pro</span>
                <span className="text-[9px] px-2 py-0.5 font-bold rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                  Active
                </span>
              </div>
              <p className="text-[10px] text-slate-400 leading-normal">
                Your monthly plan grants you unlimited cloud hub storage, custom automated rules, and 24/7 priority support access.
              </p>
              <div className="flex items-center gap-1 text-[10px] text-slate-500 font-bold border-t border-white/5 pt-3">
                <Calendar className="h-4 w-4" /> Next Renewal: 12/07/2026 (₹999/month)
              </div>
            </div>
          </div>

          {/* Reward Points */}
          <div className="p-6 rounded-2xl border border-white/5 bg-slate-900/20 space-y-4 backdrop-blur-md">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <IndianRupee className="h-4.5 w-4.5 text-emerald-400" /> Loyalty Rewards
            </h3>
            
            <div className="flex items-center justify-between">
              <div>
                <span className="text-2xl font-extrabold text-white">1,250</span>
                <span className="text-slate-500 text-xs ml-1 font-bold">Points Available</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 block">Estimated Cash Value</span>
                <span className="text-xs font-bold text-emerald-400 mt-0.5 block">₹1,250 Value</span>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Invoice History */}
      <div className="space-y-4">
        <h3 className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest px-1">Invoice Billing History</h3>
        
        <div className="rounded-2xl border border-white/5 bg-slate-900/20 overflow-hidden backdrop-blur-md">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 text-[9px] text-slate-500 font-extrabold uppercase tracking-wider">
                <th className="p-4">Invoice ID</th>
                <th className="p-4">Billing Date</th>
                <th className="p-4">Amount Charged</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {billingHistory.map((inv) => (
                <tr key={inv.id} className="border-b border-white/5 hover:bg-slate-900/10 transition-colors">
                  <td className="p-4 font-mono font-bold text-slate-300">{inv.id}</td>
                  <td className="p-4 text-slate-400 font-semibold">{inv.date}</td>
                  <td className="p-4 font-bold text-white">{inv.amount}</td>
                  <td className="p-4">
                    <span className="text-[9px] px-2 py-0.5 font-bold rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                      {inv.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-950 border border-white/5 hover:border-slate-800 text-[10px] font-bold text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer">
                      <Download className="h-3.5 w-3.5" /> PDF Invoice
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
