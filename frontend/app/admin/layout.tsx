"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Ticket,
  HelpCircle,
  BarChart3,
  Brain,
  Settings as SettingsIcon,
  LogOut,
  Menu,
  X,
  Activity
} from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import { motion, AnimatePresence } from "framer-motion";

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const { user, logout, isLoading } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const navigation = [
    { name: "Command Center",   href: "/admin/dashboard",      icon: LayoutDashboard },
    { name: "CRM Customers",    href: "/admin/customers",      icon: Users },
    { name: "Manage Tickets",   href: "/admin/tickets",        icon: Ticket },
    { name: "Knowledge Base",   href: "/admin/knowledge-base", icon: HelpCircle },
    { name: "System Analytics", href: "/admin/analytics",      icon: BarChart3 },
    { name: "AI Insights",      href: "/admin/ai-insights",    icon: Brain },
    { name: "Settings",         href: "/admin/settings",       icon: SettingsIcon },
  ];



  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#080C16]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 bg-gradient-to-tr from-emerald-600 to-teal-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Activity className="h-5 w-5 text-white animate-pulse" />
          </div>
          <span className="text-sm text-slate-550">Loading operations console...</span>
        </div>
      </div>
    );
  }

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-slate-900/10 backdrop-blur-xl border-r border-slate-900">
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-5 shrink-0 border-b border-slate-900">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 bg-gradient-to-tr from-emerald-600 to-teal-500 rounded-lg flex items-center justify-center shadow-md shadow-emerald-500/20 animate-pulse">
            <Activity className="h-4 w-4 text-white" />
          </div>
          <span className="font-extrabold tracking-tight text-xs text-white">Ops Manager</span>
        </div>
        <ThemeToggle />
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <button
              key={item.href}
              onClick={() => {
                router.push(item.href);
                setIsMobileMenuOpen(false);
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold rounded-xl transition-all duration-150 text-left cursor-pointer border border-transparent"
              style={{
                background: isActive ? "rgba(16, 185, 129, 0.08)" : "transparent",
                color: isActive ? "#10B981" : "var(--fg-muted)",
                borderColor: isActive ? "rgba(16, 185, 129, 0.15)" : "transparent",
              }}
            >
              <Icon className="h-4.5 w-4.5 shrink-0" />
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>



      {/* User Footer Card */}
      <div className="p-3 shrink-0 border-t border-slate-900">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1.5 bg-slate-950/60 border border-slate-900">
          <div className="h-8 w-8 rounded-lg flex items-center justify-center shrink-0 text-xs font-extrabold text-white bg-gradient-to-tr from-emerald-500 to-teal-500">
            {user?.full_name ? user.full_name[0].toUpperCase() : "A"}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-white truncate">
              {user?.full_name || "Admin Agent"}
            </p>
            <p className="text-[9px] text-slate-550 truncate font-semibold">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer text-slate-400 hover:text-red-400 hover:bg-red-500/5"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      {/* Sidebar — Desktop */}
      <aside className="hidden md:flex flex-col w-60 shrink-0 fixed top-0 left-0 h-full z-30">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-14 flex items-center justify-between px-4 z-40 bg-slate-950/80 backdrop-blur-xl border-b border-slate-900">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 bg-gradient-to-tr from-emerald-600 to-teal-500 rounded-lg flex items-center justify-center shadow-lg">
            <Activity className="h-3.5 w-3.5 text-white" />
          </div>
          <span className="font-extrabold text-xs text-white">Ops Console</span>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="h-9 w-9 flex items-center justify-center rounded-xl border border-slate-900 text-slate-450 hover:text-white transition-all cursor-pointer"
          >
            {isMobileMenuOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="md:hidden fixed inset-0 z-30 bg-black/60"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="md:hidden fixed top-0 left-0 h-full w-64 z-40 pt-14"
            >
              {renderSidebarContent()}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 md:ml-60 min-h-screen pt-14 md:pt-0 flex flex-col justify-between">
        <main className="flex-grow">
          {children}
        </main>
        
        {/* Footer */}
        <footer className="py-6 border-t border-slate-900 text-center text-[10px] text-slate-500 font-extrabold tracking-wider bg-slate-950/20 backdrop-blur-md">
          Created by Indhu Priya Yanamala
        </footer>
      </div>
    </div>
  );
}
