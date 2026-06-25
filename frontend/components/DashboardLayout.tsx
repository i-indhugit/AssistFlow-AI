"use client";

import React, { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import {
  LayoutDashboard,
  Package,
  MessageSquare,
  Ticket,
  HelpCircle,
  BarChart3,
  LogOut,
  Menu,
  X,
  Activity,
  User as UserIcon,
} from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import { motion, AnimatePresence } from "framer-motion";

interface DashboardLayoutProps {
  children: React.ReactNode;
  activeTab?: string;
  setActiveTab?: (tab: string) => void;
}

export default function DashboardLayout({ children, activeTab = "dashboard", setActiveTab }: DashboardLayoutProps) {
  const { user, logout, isLoading } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navigation = user?.role === "admin"
    ? [
        { name: "Admin Dashboard",   value: "dashboard", icon: LayoutDashboard },
        { name: "AI Knowledge Hub",  value: "kb",        icon: HelpCircle },
        { name: "Manage Tickets",    value: "tickets",   icon: Ticket },
        { name: "AI Chat Helper",    value: "chat",      icon: MessageSquare },
        { name: "System Analytics",  value: "analytics", icon: BarChart3 },
      ]
    : [
        { name: "Portal Home",      value: "dashboard", icon: LayoutDashboard },
        { name: "AI Support Chat",  value: "chat",      icon: MessageSquare },
        { name: "My Orders",        value: "orders",    icon: Package },
        { name: "My Tickets",       value: "tickets",   icon: Ticket },
        { name: "Help Center",      value: "kb",        icon: HelpCircle },
      ];



  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center" style={{ background: "var(--bg)" }}>
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 bg-gradient-to-tr from-emerald-600 to-teal-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Activity className="h-5 w-5 text-white animate-pulse" />
          </div>
          <span className="text-sm" style={{ color: "var(--fg-muted)" }}>Loading your workspace...</span>
        </div>
      </div>
    );
  }

  const handleTabClick = (tabValue: string) => {
    if (setActiveTab) setActiveTab(tabValue);
    setIsMobileMenuOpen(false);
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="h-16 flex items-center justify-between px-5 shrink-0 border-b" style={{ borderColor: "var(--sidebar-border)" }}>
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 bg-gradient-to-tr from-emerald-600 to-teal-500 rounded-lg flex items-center justify-center shadow-md shadow-emerald-500/20">
            <Activity className="h-4 w-4 text-white" />
          </div>
          <span className="font-bold tracking-tight text-sm" style={{ color: "var(--fg)" }}>AssistFlow AI</span>
        </div>
        <ThemeToggle />
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
        {navigation.map((item) => {
          const isActive = activeTab === item.value;
          const Icon = item.icon;
          return (
            <button
              key={item.value}
              onClick={() => handleTabClick(item.value)}
              className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-xl transition-all duration-150 group text-left"
              style={{
                background: isActive ? "var(--nav-active-bg)" : "transparent",
                color: isActive ? "var(--nav-active-text)" : "var(--fg-muted)",
                border: `1px solid ${isActive ? "var(--nav-active-border)" : "transparent"}`,
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  (e.currentTarget as HTMLElement).style.background = "var(--hover-bg)";
                  (e.currentTarget as HTMLElement).style.color = "var(--fg)";
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  (e.currentTarget as HTMLElement).style.background = "transparent";
                  (e.currentTarget as HTMLElement).style.color = "var(--fg-muted)";
                }
              }}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>

      {/* User Profile Footer */}
      <div className="p-3 shrink-0 border-t" style={{ borderColor: "var(--sidebar-border)" }}>
        <div className="flex items-center gap-3 px-3 py-3 rounded-xl mb-1" style={{ background: "var(--hover-bg)" }}>
          <div className="h-8 w-8 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold text-white"
               style={{ background: "linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)" }}>
            {user?.full_name ? user.full_name[0].toUpperCase() : user?.email?.[0].toUpperCase() ?? "U"}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold truncate" style={{ color: "var(--fg)" }}>
              {user?.full_name || "Customer"}
            </p>
            <p className="text-[10px] truncate" style={{ color: "var(--fg-subtle)" }}>{user?.email}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-semibold rounded-xl transition-all"
          style={{ color: "var(--fg-muted)" }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.background = "rgba(239,68,68,0.08)";
            (e.currentTarget as HTMLElement).style.color = "#ef4444";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.background = "transparent";
            (e.currentTarget as HTMLElement).style.color = "var(--fg-muted)";
          }}
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex" style={{ background: "var(--bg)", color: "var(--fg)" }}>
      {/* Sidebar — Desktop */}
      <aside
        className="hidden md:flex flex-col w-60 shrink-0 fixed top-0 left-0 h-full z-30 backdrop-blur-xl"
        style={{ background: "var(--sidebar-bg)", borderRight: "1px solid var(--sidebar-border)" }}
      >
        {renderSidebarContent()}
      </aside>

      {/* Mobile Header */}
      <div
        className="md:hidden fixed top-0 left-0 right-0 h-14 flex items-center justify-between px-4 z-40 backdrop-blur-xl"
        style={{ background: "var(--sidebar-bg)", borderBottom: "1px solid var(--sidebar-border)" }}
      >
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 bg-gradient-to-tr from-emerald-600 to-teal-500 rounded-lg flex items-center justify-center">
            <Activity className="h-3.5 w-3.5 text-white" />
          </div>
          <span className="font-bold text-sm" style={{ color: "var(--fg)" }}>AssistFlow AI</span>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="h-9 w-9 flex items-center justify-center rounded-xl border transition-all"
            style={{ borderColor: "var(--border)", color: "var(--fg-muted)" }}
          >
            {isMobileMenuOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="md:hidden fixed inset-0 z-30"
              style={{ background: "rgba(0,0,0,0.5)" }}
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="md:hidden fixed top-0 left-0 h-full w-64 z-40 pt-14"
              style={{ background: "var(--sidebar-bg)", borderRight: "1px solid var(--sidebar-border)" }}
            >
              {renderSidebarContent()}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 md:ml-60 min-h-screen pt-14 md:pt-0 overflow-auto">
        {children}
      </main>
    </div>
  );
}
