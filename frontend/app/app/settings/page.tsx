"use client";

import React, { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "next-themes";
import { 
  Settings as SettingsIcon, 
  Sun, 
  Moon, 
  Bell, 
  Mail, 
  ShieldAlert, 
  User as UserIcon,
  CheckCircle2
} from "lucide-react";
import { motion } from "framer-motion";

export default function CustomerSettingsPage() {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();
  const [profileName, setProfileName] = useState(user?.full_name || "");

  // Simulated settings states
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [ticketAlerts, setTicketAlerts] = useState(true);
  const [promoAlerts, setPromoAlerts] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="p-6 md:p-8 max-w-3xl mx-auto space-y-8 text-white">
      {/* Toast Alert */}
      {savedSuccess && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-2 bg-emerald-950 border border-emerald-500/30 px-4 py-3 rounded-xl shadow-2xl text-xs font-bold text-emerald-400 animate-pulse">
          <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400" />
          <span>Settings saved successfully!</span>
        </div>
      )}

      {/* Page Title */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
          Settings
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Customize your theme settings, manage email notifications, and edit profile configurations.
        </p>
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-8">
        
        {/* Section: Theme Preference */}
        <div className="p-6 rounded-2xl border border-white/5 bg-slate-900/20 space-y-5 backdrop-blur-md">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <Sun className="h-4.5 w-4.5 text-emerald-400" /> Theme Selection
          </h3>
          <p className="text-[10px] text-slate-500 font-semibold leading-normal">
            Choose your preferred viewing workspace. Theme configurations are saved globally.
          </p>

          <div className="grid grid-cols-2 gap-4">
            {[
              { id: "light", label: "Light Mode", desc: "Notion + Apple look", icon: Sun, color: "text-amber-500" },
              { id: "dark", label: "Dark Mode", desc: "Deep Navy premium look", icon: Moon, color: "text-indigo-400" }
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
                      ? "bg-indigo-600/10 border-indigo-500/50 text-white" 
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

        {/* Section: Notifications */}
        <div className="p-6 rounded-2xl border border-white/5 bg-slate-900/20 space-y-5 backdrop-blur-md">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <Bell className="h-4.5 w-4.5 text-emerald-400" /> Notification Preferences
          </h3>

          <div className="space-y-4">
            {/* Notification Row 1 */}
            <div className="flex items-center justify-between p-3.5 bg-slate-950/40 border border-white/5 rounded-xl">
              <div className="flex gap-3 items-start pr-4">
                <Mail className="h-4.5 w-4.5 text-slate-500 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <p className="font-bold">Email Notifications</p>
                  <p className="text-[9px] text-slate-500 mt-0.5 leading-normal">Receive monthly product bills and invoice updates.</p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={emailNotifications}
                onChange={(e) => setEmailNotifications(e.target.checked)}
                className="h-4 w-4 accent-emerald-500 rounded border-white/10 bg-slate-950"
              />
            </div>

            {/* Notification Row 2 */}
            <div className="flex items-center justify-between p-3.5 bg-slate-950/40 border border-white/5 rounded-xl">
              <div className="flex gap-3 items-start pr-4">
                <SettingsIcon className="h-4.5 w-4.5 text-slate-500 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <p className="font-bold">Support Reply Alerts</p>
                  <p className="text-[9px] text-slate-500 mt-0.5 leading-normal">Get instant alerts when support agents reply to active tickets.</p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={ticketAlerts}
                onChange={(e) => setTicketAlerts(e.target.checked)}
                className="h-4 w-4 accent-emerald-500 rounded border-white/10 bg-slate-950"
              />
            </div>

            {/* Notification Row 3 */}
            <div className="flex items-center justify-between p-3.5 bg-slate-950/40 border border-white/5 rounded-xl">
              <div className="flex gap-3 items-start pr-4">
                <ShieldAlert className="h-4.5 w-4.5 text-slate-500 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <p className="font-bold">Promotional Updates</p>
                  <p className="text-[9px] text-slate-500 mt-0.5 leading-normal">Receive occasional emails with enterprise offers and upgrades.</p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={promoAlerts}
                onChange={(e) => setPromoAlerts(e.target.checked)}
                className="h-4 w-4 accent-emerald-500 rounded border-white/10 bg-slate-950"
              />
            </div>
          </div>
        </div>

        {/* Section: Profile Info */}
        <div className="p-6 rounded-2xl border border-white/5 bg-slate-900/20 space-y-5 backdrop-blur-md">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <UserIcon className="h-4.5 w-4.5 text-emerald-400" /> Profile Details
          </h3>

          <div>
            <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-2">Display Name</label>
            <input
              type="text"
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-900 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all"
            />
          </div>
        </div>

        {/* Actions Submit */}
        <div className="flex justify-end gap-3 pt-2">
          <button
            type="submit"
            className="px-6 py-3 bg-gradient-to-r from-primary to-secondary text-white text-xs font-bold rounded-xl shadow-lg active:scale-95 transition-all cursor-pointer"
          >
            Save Configuration
          </button>
        </div>

      </form>
    </div>
  );
}
