"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useInView } from "framer-motion";
import ThemeToggle from "@/components/ThemeToggle";
import { 
  Sparkles, 
  ArrowRight, 
  Upload, 
  Brain, 
  MessageSquare, 
  FileText, 
  CheckCircle, 
  Activity, 
  Shield, 
  Database, 
  Layers, 
  HelpCircle, 
  Check, 
  Menu, 
  X,
  Clock,
  ThumbsUp,
  User,
  Settings,
  CornerDownRight,
  ExternalLink,
  ChevronRight,
  ArrowUpRight,
  AlertTriangle,
  Send,
  Users,
  BarChart,
  Search,
  Filter,
  ArrowDownRight,
  RefreshCw,
  Plus
} from "lucide-react";

// Helper components for counting and live updates
function LiveCounter({ value, intervalMs = 3000, maxDiff = 3 }: { value: number; intervalMs?: number; maxDiff?: number }) {
  const [currentVal, setCurrentVal] = useState(value);

  useEffect(() => {
    const timer = setInterval(() => {
      const change = Math.floor(Math.random() * (maxDiff * 2 + 1)) - maxDiff;
      setCurrentVal((prev) => Math.max(1, prev + change));
    }, intervalMs);

    return () => clearInterval(timer);
  }, [value, intervalMs, maxDiff]);

  return <span className="tabular-nums font-extrabold">{currentVal}</span>;
}

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Mouse spotlight coordinates
  const heroRef = useRef<HTMLDivElement>(null);
  const [spotlightPos, setSpotlightPos] = useState({ x: 0, y: 0 });
  const handleMouseMove = (e: React.MouseEvent) => {
    if (heroRef.current) {
      const rect = heroRef.current.getBoundingClientRect();
      setSpotlightPos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    }
  };

  // --- Live Stats Incrementor (Section 1 & 3) ---
  const [resolvedToday, setResolvedToday] = useState(432);
  useEffect(() => {
    const timer = setInterval(() => {
      setResolvedToday((prev) => prev + 1);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  // --- Kanban Board Simulation (Section 4) ---
  // Statuses: 'new', 'in_progress', 'resolved', 'closed'
  const [kanbanTickets, setKanbanTickets] = useState([
    { id: 1042, issue: "Refund Request", priority: "High", status: "in_progress", assignee: "Sneha Patel" },
    { id: 1043, issue: "Password Reset", priority: "Medium", status: "resolved", assignee: "Rahul Verma" },
    { id: 1044, issue: "Delivery Delay", priority: "High", status: "new", assignee: "Support Queue" },
    { id: 1045, issue: "Billing Inquiry", priority: "Medium", status: "new", assignee: "Jane Doe" },
    { id: 1046, issue: "API Access Key", priority: "High", status: "in_progress", assignee: "Sneha Patel" }
  ]);

  useEffect(() => {
    const timer = setInterval(() => {
      setKanbanTickets((prevTickets) => {
        // Pick a ticket to move
        const idx = Math.floor(Math.random() * prevTickets.length);
        const ticket = { ...prevTickets[idx] };
        
        // Define status progression
        if (ticket.status === "new") {
          ticket.status = "in_progress";
        } else if (ticket.status === "in_progress") {
          ticket.status = "resolved";
        } else if (ticket.status === "resolved") {
          ticket.status = "closed";
        } else {
          ticket.status = "new";
        }

        const updated = [...prevTickets];
        updated[idx] = ticket;
        return updated;
      });
    }, 4000); // Shift tickets every 4s

    return () => clearInterval(timer);
  }, []);


  // --- AI Insights Engine Feed (Section 5) ---
  const [aiInsights, setAiInsights] = useState([
    { id: 1, text: "Customer satisfaction decreased by 5% this morning.", type: "warning" },
    { id: 2, text: "Refund requests increased by 18% in the billing sector.", type: "alert" },
    { id: 3, text: "Shipping-related issues increased this week in region West.", type: "alert" },
    { id: 4, text: "Customer Priya Sharma is at risk of churn.", type: "risk" }
  ]);

  useEffect(() => {
    const additionalInsights = [
      { text: "Response SLA breaches dropped by 12% following AI auto-resolution.", type: "success" },
      { text: "Authentication ticket volume spiked; check SSO provider logs.", type: "warning" },
      { text: "High satisfaction index (98%) recorded for resolved refunds today.", type: "success" },
      { text: "Delivery latency alerts generated for 5 pending customer profiles.", type: "alert" }
    ];

    const timer = setInterval(() => {
      const randomInsight = additionalInsights[Math.floor(Math.random() * additionalInsights.length)];
      setAiInsights((prev) => {
        const next = [...prev];
        next.shift(); // Remove oldest
        next.push({ id: Date.now(), text: randomInsight.text, type: randomInsight.type });
        return next;
      });
    }, 5000);

    return () => clearInterval(timer);
  }, []);


  // --- Live Activity Feed Simulation (Section 9) ---
  const [activities, setActivities] = useState([
    { id: 1, text: "Priya Sharma submitted a ticket.", time: "Just Now", type: "new_ticket" },
    { id: 2, text: "Refund Request resolved by Sneha Patel.", time: "1 min ago", type: "resolved" },
    { id: 3, text: "Customer satisfaction survey completed: 5/5.", time: "3 mins ago", type: "survey" },
    { id: 4, text: "Knowledge base updated with RefundPolicy.pdf.", time: "10 mins ago", type: "kb" }
  ]);

  useEffect(() => {
    const list = [
      { text: "AI recommendation generated: Offer loyalty discount to Priya Sharma.", type: "ai" },
      { text: "New support conversation started by user tech@company.com.", type: "new_ticket" },
      { text: "Password Reset ticket resolved by Rahul Verma.", type: "resolved" },
      { text: "Delivery Delay ticket updated: parcel in transit.", type: "kb" }
    ];

    const timer = setInterval(() => {
      const idx = Math.floor(Math.random() * list.length);
      const chosen = list[idx];
      setActivities((prev) => {
        const next = [{ id: Date.now(), text: chosen.text, time: "Just Now", type: chosen.type }, ...prev];
        if (next.length > 5) {
          next.pop();
        }
        return next;
      });
    }, 3500);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-[#080C16] text-slate-100 flex flex-col relative overflow-hidden font-sans antialiased">
      
      {/* Background ambient lighting */}
      <div className="absolute top-[-20%] left-[-15%] w-[60%] h-[50%] bg-emerald-500/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-[20%] right-[-15%] w-[55%] h-[60%] bg-teal-500/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[5%] left-[5%] w-[45%] h-[45%] bg-cyan-500/5 rounded-full blur-[130px] pointer-events-none" />

      {/* Grid Pattern Background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0c1324_1px,transparent_1px),linear-gradient(to_bottom,#0c1324_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none opacity-20" />

      {/* Header */}
      <header className="border-b border-[#1D2B4D] bg-[#080C16]/65 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-gradient-to-tr from-emerald-600 to-teal-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Activity className="h-6 w-6 text-white" />
            </div>
            <span className="font-extrabold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400">
              AssistFlow AI
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-400">
            <a href="#customer-360" className="hover:text-white transition-colors">Customer 360</a>
            <a href="#operations" className="hover:text-white transition-colors">Operations</a>
            <a href="#tickets" className="hover:text-white transition-colors">Tickets</a>
            <a href="#insights" className="hover:text-white transition-colors">AI Insights</a>
            <a href="#analytics" className="hover:text-white transition-colors">Analytics</a>
          </nav>

          <div className="hidden md:flex items-center gap-4">
            <ThemeToggle />
            <Link href="/login" className="text-sm font-semibold text-slate-400 hover:text-white transition-colors">
              Sign In
            </Link>
            <Link
              href="/register"
              className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-sm font-semibold py-2.5 px-5 rounded-xl shadow-lg shadow-emerald-600/20 transition-all active:scale-[0.98]"
            >
              Get Started
            </Link>
          </div>

          <div className="flex items-center gap-2.5 md:hidden">
            <ThemeToggle />
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-400 hover:text-white focus:outline-none"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-[#1D2B4D] bg-[#080C16]/95"
            >
              <div className="px-4 py-6 space-y-4 flex flex-col font-medium text-slate-400">
                <a href="#customer-360" onClick={() => setMobileMenuOpen(false)} className="hover:text-white transition-colors py-2 border-b border-[#1D2B4D]">Customer 360</a>
                <a href="#operations" onClick={() => setMobileMenuOpen(false)} className="hover:text-white transition-colors py-2 border-b border-[#1D2B4D]">Operations</a>
                <a href="#tickets" onClick={() => setMobileMenuOpen(false)} className="hover:text-white transition-colors py-2 border-b border-[#1D2B4D]">Tickets</a>
                <a href="#insights" onClick={() => setMobileMenuOpen(false)} className="hover:text-white transition-colors py-2 border-b border-[#1D2B4D]">AI Insights</a>
                <a href="#analytics" onClick={() => setMobileMenuOpen(false)} className="hover:text-white transition-colors py-2">Analytics</a>
                <div className="pt-4 flex flex-col gap-3">
                  <Link href="/login" onClick={() => setMobileMenuOpen(false)} className="text-center py-2.5 rounded-xl border border-[#1D2B4D] text-sm font-semibold hover:text-white transition-colors">
                    Sign In
                  </Link>
                  <Link href="/register" onClick={() => setMobileMenuOpen(false)} className="text-center bg-gradient-to-r from-emerald-600 to-teal-600 text-white py-2.5 rounded-xl text-sm font-semibold shadow-lg shadow-emerald-600/25">
                    Get Started
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* HERO SECTION */}
      <section 
        ref={heroRef}
        onMouseMove={handleMouseMove}
        className="relative pt-12 pb-24 md:py-32 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 overflow-hidden"
      >
        {/* Spotlight Follow layer */}
        <div 
          className="absolute inset-0 pointer-events-none opacity-40 transition-opacity duration-300"
          style={{
            background: `radial-gradient(600px circle at ${spotlightPos.x}px ${spotlightPos.y}px, rgba(16, 185, 129, 0.05), transparent 80%)`,
          }}
        />

        <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center relative z-10">
          
          {/* Left Text Box */}
          <div className="lg:col-span-5 flex flex-col text-left">
            <motion.div
              initial={{ opacity: 0, y: -15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 self-start px-3.5 py-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/5 text-emerald-400 text-xs font-semibold mb-6 tracking-wide animate-pulse"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Slightly support operational, not a chatbot landing.
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight"
            >
              Customer Support Powered by{" "}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400">
                Intelligence
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mt-6 text-sm sm:text-base text-slate-400 leading-relaxed max-w-xl"
            >
              AssistFlow AI combines customer profiles, support tickets, conversation history, knowledge bases, and AI insights into one intelligent support platform.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mt-10 flex flex-col sm:flex-row gap-4 w-full sm:w-auto font-semibold text-xs"
            >
              <Link
                href="/register"
                className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white py-3.5 px-8 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 active:scale-[0.98] transition-all"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#operations"
                className="bg-[#0E162B] border border-[#1D2B4D] hover:bg-[#16233F] text-slate-300 hover:text-white py-3.5 px-8 rounded-xl flex items-center justify-center gap-2 active:scale-[0.98] transition-all shadow-md"
              >
                Explore Dashboard
              </a>
            </motion.div>
          </div>

          {/* Right Hero Dashboard Frame */}
          <div className="lg:col-span-7 flex justify-center relative">
            <div className="absolute inset-0 bg-emerald-500/5 rounded-3xl blur-3xl pointer-events-none" />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.98, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="w-full bg-[#0E162B]/60 border border-[#1D2B4D] rounded-2xl overflow-hidden shadow-2xl p-6 space-y-6"
            >
              {/* Dashboard header mock */}
              <div className="flex items-center justify-between border-b border-[#1D2B4D] pb-4">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold text-sm">
                    A
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white">AssistFlow Analytics Console</h3>
                    <p className="text-[10px] text-slate-500">Live operational sync status</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse mt-1.5" />
                  <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Syncing live</span>
                </div>
              </div>

              {/* Dashboard Content Grid */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                
                {/* Customer Profile Node (Sarah Johnson) */}
                <div className="md:col-span-7 bg-slate-950 border border-slate-900 rounded-xl p-4 space-y-3.5">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-indigo-600/15 text-indigo-400 flex items-center justify-center font-extrabold text-xs">
                      PS
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white">Priya Sharma</h4>
                      <p className="text-[9px] text-slate-500">Customer since Jan 2023</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 border-t border-slate-900 pt-3 text-[10px]">
                    <div>
                      <span className="text-slate-500">Total Orders:</span>
                      <p className="font-bold text-slate-300">42 orders</p>
                    </div>
                    <div>
                      <span className="text-slate-500">LTV Amount:</span>
                      <p className="font-bold text-indigo-400">₹2,69,999</p>
                    </div>
                    <div>
                      <span className="text-slate-500">CSAT Score:</span>
                      <p className="font-bold text-green-400">95% Satisfaction</p>
                    </div>
                    <div>
                      <span className="text-slate-500">Open Tickets:</span>
                      <p className="font-bold text-red-400">1 ticket active</p>
                    </div>
                  </div>
                </div>

                {/* AI Recommendation Action Card */}
                <div className="md:col-span-5 bg-slate-950 border border-slate-900 rounded-xl p-4 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-1 text-[9px] text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20 font-bold">
                      <Brain className="h-3 w-3" />
                      <span>AI INSIGHT</span>
                    </div>
                    <p className="text-[10px] text-slate-400 leading-normal">
                      Customer has contacted support 5 times this month. Refund-related requests increased.
                    </p>
                  </div>
                  <div className="border-t border-slate-900 pt-3 mt-3">
                    <span className="text-[9px] text-slate-500 uppercase tracking-widest font-extrabold block">Recommended Action</span>
                    <div className="flex items-center justify-between text-[10px] text-white font-bold bg-purple-500/10 border border-purple-500/20 rounded px-2.5 py-1.5 mt-1">
                      <span>Assign Priority Support</span>
                      <ArrowRight className="h-3 w-3 text-purple-400" />
                    </div>
                  </div>
                </div>

              </div>

              {/* Support Overview metrics: Open, Resolved, latency */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4 bg-slate-950/40 border border-slate-900 rounded-xl p-4">
                <div className="flex flex-col">
                  <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Open Tickets</span>
                  <span className="text-lg font-bold text-white mt-0.5">
                    <LiveCounter value={127} maxDiff={2} />
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Resolved Today</span>
                  <span className="text-lg font-extrabold text-white mt-0.5 tabular-nums">
                    {resolvedToday}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Avg Response</span>
                  <span className="text-lg font-bold text-white mt-0.5">1.8 min</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Customer CSAT</span>
                  <span className="text-lg font-bold text-green-400 mt-0.5">94%</span>
                </div>
                <div className="flex flex-col col-span-2 md:col-span-1">
                  <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">AI Resolution</span>
                  <span className="text-lg font-bold text-indigo-400 mt-0.5">78%</span>
                </div>
              </div>

            </motion.div>
          </div>

        </div>
      </section>

      {/* SECTION 2: CUSTOMER 360° VIEW */}
      <section id="customer-360" className="py-24 border-t border-slate-900 bg-slate-950/20 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <h2 className="text-3xl font-extrabold text-white tracking-tight sm:text-4xl">
              Customer 360° Profile view
            </h2>
            <p className="mt-4 text-slate-400 leading-relaxed text-sm">
              Consolidate client history, ticket queues, LTV margins, and behavioral recommendations in a single layout.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 relative items-center max-w-5xl mx-auto">
            
            {/* Left nodes: Customer information, purchase logs */}
            <div className="space-y-4">
              <motion.div 
                initial={{ opacity: 0, x: -25 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="bg-slate-900 border border-slate-800 p-5 rounded-2xl"
              >
                <h3 className="text-xs font-bold text-white mb-2 uppercase tracking-wide flex items-center justify-between">
                  <span>Customer Profile</span>
                  <User className="h-4 w-4 text-indigo-400" />
                </h3>
                <div className="text-xs space-y-1.5 text-slate-400">
                  <p><span className="text-slate-500">Name:</span> Priya Sharma</p>
                  <p><span className="text-slate-500">Lifetime Value:</span> ₹2,69,999</p>
                  <p><span className="text-slate-500">Satisfaction Score:</span> 95%</p>
                </div>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, x: -25 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.15 }}
                className="bg-slate-900 border border-slate-800 p-5 rounded-2xl"
              >
                <h3 className="text-xs font-bold text-white mb-2 uppercase tracking-wide flex items-center justify-between">
                  <span>Purchase History</span>
                  <Database className="h-4 w-4 text-indigo-400" />
                </h3>
                <div className="text-xs space-y-1.5 text-slate-400">
                  <p><span className="text-slate-500">Total Orders:</span> 42 orders</p>
                  <p><span className="text-slate-500">Recent Purchase:</span> June 12, 2026</p>
                  <p><span className="text-slate-500">Loyalty Category:</span> Platinum Enterprise</p>
                </div>
              </motion.div>
            </div>

            {/* Center Node (Sarah Johnson Hub) */}
            <div className="flex flex-col items-center justify-center shrink-0 py-6 md:py-0">
              <div className="relative flex items-center justify-center h-28 w-28">
                <div className="absolute inset-0 bg-indigo-500/10 rounded-full animate-ping" />
                <div className="absolute inset-4 bg-purple-500/5 rounded-full animate-pulse" />
                <div className="h-20 w-20 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex flex-col items-center justify-center shadow-lg shadow-indigo-600/35 border border-white/10">
                  <span className="text-xs text-slate-200">Customer</span>
                  <span className="font-extrabold text-sm text-white">Priya S.</span>
                </div>
              </div>
              <span className="text-[10px] text-slate-500 mt-4 uppercase tracking-widest font-extrabold">Enterprise Node</span>
            </div>

            {/* Right nodes: Support History, Tickets & AI Recommendations */}
            <div className="space-y-4">
              <motion.div 
                initial={{ opacity: 0, x: 25 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="bg-slate-900 border border-slate-800 p-5 rounded-2xl"
              >
                <h3 className="text-xs font-bold text-white mb-2 uppercase tracking-wide flex items-center justify-between">
                  <span>Support Tickets</span>
                  <Layers className="h-4 w-4 text-indigo-400" />
                </h3>
                <div className="text-xs space-y-1.5 text-slate-400">
                  <p><span className="text-slate-500">Lifetime Tickets:</span> 8 tickets</p>
                  <p><span className="text-slate-500">Average Rating:</span> 4.8 / 5.0</p>
                  <p><span className="text-slate-500">Pending Resolution:</span> 1 Refund Request</p>
                </div>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, x: 25 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.15 }}
                className="bg-slate-900 border border-slate-800 p-5 rounded-2xl border-purple-500/20"
              >
                <h3 className="text-xs font-bold text-purple-400 mb-2 uppercase tracking-wide flex items-center justify-between">
                  <span>AI Recommendations</span>
                  <Brain className="h-4 w-4 text-purple-400" />
                </h3>
                <div className="text-xs space-y-1.5 text-slate-400">
                  <p>✓ Flagged Churn risk: offer loyalty tier benefits</p>
                  <p>✓ Assign to Sneha Patel for specialized billing resolution</p>
                </div>
              </motion.div>
            </div>

            {/* Canvas/Decorative connectors */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none hidden md:block opacity-25" viewBox="0 0 1000 400">
              <path d="M 280 100 L 450 200 M 280 280 L 450 200" stroke="#6366f1" strokeWidth="1.5" strokeDasharray="3" />
              <path d="M 720 100 L 550 200 M 720 280 L 550 200" stroke="#a855f7" strokeWidth="1.5" strokeDasharray="3" />
            </svg>

          </div>
        </div>
      </section>

      {/* SECTION 3: SUPPORT OPERATIONS CENTER */}
      <section id="operations" className="py-24 border-t border-slate-900 bg-slate-950/40 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <h2 className="text-3xl font-extrabold text-white tracking-tight sm:text-4xl">
              Support Operations Center
            </h2>
            <p className="mt-4 text-slate-400 leading-relaxed text-sm">
              Live operational metrics, ticket resolution trends, and service-level index analytics.
            </p>
          </div>

          {/* Metrics grids */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
            {[
              { label: "Open Tickets", val: <LiveCounter value={127} maxDiff={1} /> },
              { label: "Pending Tickets", val: "32 tickets" },
              { label: "Resolved Today", val: resolvedToday },
              { label: "Avg Resolution Time", val: "4.2 Hours" }
            ].map((metric, idx) => (
              <div key={idx} className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{metric.label}</span>
                <p className="text-2xl font-extrabold text-white mt-1 select-all">{metric.val}</p>
              </div>
            ))}
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            
            {/* Chart 1: Resolution Trends */}
            <div className="bg-slate-900/30 border border-slate-900 p-6 rounded-2xl">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wide">Resolution Trends</h3>
                  <p className="text-[10px] text-slate-500">Automated AI vs helpdesk agents</p>
                </div>
                <div className="flex gap-4 text-[10px] font-semibold text-slate-400">
                  <div className="flex items-center gap-1">
                    <div className="h-2.5 w-2.5 rounded bg-indigo-500" />
                    <span>AI Resolved</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="h-2.5 w-2.5 rounded bg-purple-500" />
                    <span>Manual Resolved</span>
                  </div>
                </div>
              </div>

              {/* Resolution SVG Line Chart */}
              <div className="h-44 relative flex items-end">
                <svg className="w-full h-full overflow-visible" viewBox="0 0 400 150">
                  <line x1="0" y1="30" x2="400" y2="30" stroke="#192434" strokeWidth="0.5" />
                  <line x1="0" y1="75" x2="400" y2="75" stroke="#192434" strokeWidth="0.5" />
                  <line x1="0" y1="120" x2="400" y2="120" stroke="#192434" strokeWidth="0.5" />
                  
                  {/* AI path */}
                  <motion.path 
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    d="M 10 130 C 80 110 150 80 220 50 T 390 18" 
                    fill="none" 
                    stroke="#6366f1" 
                    strokeWidth="3.5" 
                  />

                  {/* Manual path */}
                  <motion.path 
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.5, ease: "easeOut", delay: 0.2 }}
                    d="M 10 90 Q 80 100 150 110 T 290 120 T 390 132" 
                    fill="none" 
                    stroke="#a855f7" 
                    strokeWidth="2" 
                    strokeDasharray="4"
                  />
                </svg>
                <div className="absolute bottom-[-10px] w-full flex justify-between text-[9px] text-slate-500 font-bold">
                  <span>Mon</span>
                  <span>Tue</span>
                  <span>Wed</span>
                  <span>Thu</span>
                  <span>Fri</span>
                  <span>Sat</span>
                </div>
              </div>
            </div>

            {/* Chart 2: Customer Satisfaction index */}
            <div className="bg-slate-900/30 border border-slate-900 p-6 rounded-2xl">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wide">Customer Satisfaction Trends</h3>
                  <p className="text-[10px] text-slate-500">Weekly CSAT benchmark percentage</p>
                </div>
                <div className="inline-flex items-center gap-1.5 text-[10px] text-green-400 bg-green-500/10 px-2.5 py-0.5 rounded font-extrabold border border-green-500/20">
                  <span>CSAT 94% Peak</span>
                </div>
              </div>

              {/* CSAT SVG Bar Chart */}
              <div className="h-44 relative flex items-end justify-between px-4">
                {[
                  { month: "Jan", val: 89 },
                  { month: "Feb", val: 91 },
                  { month: "Mar", val: 92 },
                  { month: "Apr", val: 93 },
                  { month: "May", val: 94 },
                  { month: "Jun", val: 95 }
                ].map((item, idx) => (
                  <div key={idx} className="flex flex-col items-center gap-2 h-full justify-end w-8">
                    <span className="text-[9px] text-slate-400 font-bold">{item.val}%</span>
                    <div className="h-full w-full bg-slate-900 rounded-t overflow-hidden relative" style={{ height: `${item.val * 0.8}px` }}>
                      <motion.div 
                        initial={{ height: "0%" }}
                        whileInView={{ height: "100%" }}
                        viewport={{ once: true }}
                        transition={{ duration: 1, delay: idx * 0.1 }}
                        className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-indigo-600 to-indigo-400 rounded-t"
                      />
                    </div>
                    <span className="text-[9px] text-slate-500 font-bold mt-1">{item.month}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* SECTION 4: TICKET MANAGEMENT SYSTEM */}
      <section id="tickets" className="py-24 border-t border-slate-900 bg-slate-950/20 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <h2 className="text-3xl font-extrabold text-white tracking-tight sm:text-4xl">
              Ticket Management Center
            </h2>
            <p className="mt-4 text-slate-400 leading-relaxed text-sm">
              Watch tickets route and transition columns automatically as status changes are synchronized live.
            </p>
          </div>

          {/* Kanban Board Container */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 max-w-6xl mx-auto items-stretch">
            
            {/* Column 1: New */}
            <div className="bg-slate-900/30 border border-slate-900/80 rounded-2xl p-4 flex flex-col min-h-[300px]">
              <div className="flex items-center justify-between border-b border-slate-900 pb-3 mb-4">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                  New
                </span>
                <span className="text-[10px] text-slate-500 font-bold">
                  {kanbanTickets.filter(t => t.status === "new").length}
                </span>
              </div>
              <div className="space-y-3 flex-grow">
                <AnimatePresence>
                  {kanbanTickets.filter(t => t.status === "new").map((t) => (
                    <motion.div 
                      key={t.id}
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="bg-slate-950 border border-slate-900 rounded-xl p-3 space-y-2.5 relative group hover:border-slate-800"
                    >
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="text-slate-500 font-bold">#{t.id}</span>
                        <span className="bg-red-500/10 text-red-400 border border-red-500/20 px-1.5 py-0.5 rounded font-extrabold">{t.priority}</span>
                      </div>
                      <h4 className="text-xs font-bold text-white">{t.issue}</h4>
                      <div className="flex items-center justify-between text-[10px] text-slate-500 border-t border-slate-900 pt-2">
                        <span>Queue: {t.assignee}</span>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>

            {/* Column 2: In Progress */}
            <div className="bg-slate-900/30 border border-slate-900/80 rounded-2xl p-4 flex flex-col min-h-[300px]">
              <div className="flex items-center justify-between border-b border-slate-900 pb-3 mb-4">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-yellow-500" />
                  In Progress
                </span>
                <span className="text-[10px] text-slate-500 font-bold">
                  {kanbanTickets.filter(t => t.status === "in_progress").length}
                </span>
              </div>
              <div className="space-y-3 flex-grow">
                <AnimatePresence>
                  {kanbanTickets.filter(t => t.status === "in_progress").map((t) => (
                    <motion.div 
                      key={t.id}
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="bg-slate-950 border border-slate-900 rounded-xl p-3 space-y-2.5 hover:border-slate-800"
                    >
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="text-slate-500 font-bold">#{t.id}</span>
                        <span className="bg-red-500/10 text-red-400 border border-red-500/20 px-1.5 py-0.5 rounded font-extrabold">{t.priority}</span>
                      </div>
                      <h4 className="text-xs font-bold text-white">{t.issue}</h4>
                      <div className="flex items-center justify-between text-[10px] text-slate-500 border-t border-slate-900 pt-2">
                        <span>Assignee: {t.assignee}</span>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>

            {/* Column 3: Resolved */}
            <div className="bg-slate-900/30 border border-slate-900/80 rounded-2xl p-4 flex flex-col min-h-[300px]">
              <div className="flex items-center justify-between border-b border-slate-900 pb-3 mb-4">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
                  Resolved
                </span>
                <span className="text-[10px] text-slate-500 font-bold">
                  {kanbanTickets.filter(t => t.status === "resolved").length}
                </span>
              </div>
              <div className="space-y-3 flex-grow">
                <AnimatePresence>
                  {kanbanTickets.filter(t => t.status === "resolved").map((t) => (
                    <motion.div 
                      key={t.id}
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="bg-slate-950 border border-slate-900 rounded-xl p-3 space-y-2.5 hover:border-slate-800"
                    >
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="text-slate-500 font-bold">#{t.id}</span>
                        <span className="bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 px-1.5 py-0.5 rounded font-extrabold">{t.priority}</span>
                      </div>
                      <h4 className="text-xs font-bold text-white">{t.issue}</h4>
                      <div className="flex items-center justify-between text-[10px] text-slate-500 border-t border-slate-900 pt-2">
                        <span>Closed by: {t.assignee}</span>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>

            {/* Column 4: Closed */}
            <div className="bg-slate-900/30 border border-slate-900/80 rounded-2xl p-4 flex flex-col min-h-[300px]">
              <div className="flex items-center justify-between border-b border-slate-900 pb-3 mb-4">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-slate-500" />
                  Closed
                </span>
                <span className="text-[10px] text-slate-500 font-bold">
                  {kanbanTickets.filter(t => t.status === "closed").length}
                </span>
              </div>
              <div className="space-y-3 flex-grow">
                <AnimatePresence>
                  {kanbanTickets.filter(t => t.status === "closed").map((t) => (
                    <motion.div 
                      key={t.id}
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="bg-slate-950 border border-slate-900 rounded-xl p-3 space-y-2.5 opacity-60"
                    >
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="text-slate-500 font-bold">#{t.id}</span>
                      </div>
                      <h4 className="text-xs font-bold text-white line-through">{t.issue}</h4>
                      <div className="flex items-center justify-between text-[10px] text-slate-600 border-t border-slate-900 pt-2">
                        <span>Done: {t.assignee}</span>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* SECTION 5: AI INSIGHTS ENGINE */}
      <section id="insights" className="py-24 border-t border-slate-900 bg-slate-950/40 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            
            {/* AI Engine Copy */}
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-indigo-500/20 bg-indigo-500/5 text-indigo-400 text-xs font-semibold mb-6">
                Support Intelligence
              </div>
              <h2 className="text-3xl font-extrabold text-white tracking-tight sm:text-4xl">
                AI Insights Engine
              </h2>
              <p className="mt-4 text-slate-400 leading-relaxed text-sm">
                AssistFlow AI automatically flags behavioral deviations, customer churn warnings, and resolution alerts to prioritize operational response vectors.
              </p>
              
              <div className="mt-8 space-y-4 text-xs font-semibold text-slate-400">
                <div className="flex items-center gap-3">
                  <div className="h-5 w-5 rounded-full bg-green-500/10 text-green-400 flex items-center justify-center shrink-0">
                    <Check className="h-3.5 w-3.5" />
                  </div>
                  <span>Flags customers with high churn risk and automatically suggests custom offers</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-5 w-5 rounded-full bg-green-500/10 text-green-400 flex items-center justify-center shrink-0">
                    <Check className="h-3.5 w-3.5" />
                  </div>
                  <span>Escalates unresolved or recurring queries to priority queues</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-5 w-5 rounded-full bg-green-500/10 text-green-400 flex items-center justify-center shrink-0">
                    <Check className="h-3.5 w-3.5" />
                  </div>
                  <span>Generates weekly sector statistics and ticket volume projections</span>
                </div>
              </div>
            </div>

            {/* Live Insights Log Screen */}
            <div className="bg-slate-900/30 border border-slate-900 rounded-2xl p-6 flex flex-col min-h-[300px] justify-between relative overflow-hidden">
              <div className="absolute top-4 right-6 text-[10px] text-slate-500 uppercase tracking-widest font-extrabold">
                Live Alert Stream
              </div>

              <div className="space-y-3.5 mt-8 flex-grow">
                <AnimatePresence initial={false}>
                  {aiInsights.map((insight) => (
                    <motion.div
                      key={insight.id}
                      initial={{ opacity: 0, height: 0, y: 15 }}
                      animate={{ opacity: 1, height: "auto", y: 0 }}
                      exit={{ opacity: 0, height: 0, y: -15 }}
                      transition={{ duration: 0.4 }}
                      className="bg-slate-950 border border-slate-900/80 rounded-xl p-3.5 flex items-center gap-3.5"
                    >
                      {insight.type === "warning" && (
                        <div className="h-8 w-8 rounded-lg bg-yellow-500/10 text-yellow-400 flex items-center justify-center shrink-0">
                          <AlertTriangle className="h-4 w-4" />
                        </div>
                      )}
                      {insight.type === "alert" && (
                        <div className="h-8 w-8 rounded-lg bg-red-500/10 text-red-400 flex items-center justify-center shrink-0">
                          <Activity className="h-4 w-4" />
                        </div>
                      )}
                      {insight.type === "risk" && (
                        <div className="h-8 w-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center shrink-0">
                          <Brain className="h-4 w-4" />
                        </div>
                      )}
                      {insight.type === "success" && (
                        <div className="h-8 w-8 rounded-lg bg-green-500/10 text-green-400 flex items-center justify-center shrink-0">
                          <CheckCircle className="h-4 w-4" />
                        </div>
                      )}
                      <div className="text-xs font-medium text-slate-300">
                        {insight.text}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              <div className="border-t border-slate-900 pt-4 mt-4 text-[9px] text-slate-500 flex items-center justify-between font-bold">
                <span>Model: Gemini 2.5 Flash Insight Engine</span>
                <span className="text-indigo-400 cursor-pointer">Configure triggers</span>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* SECTION 6: CUSTOMER JOURNEY TIMELINE */}
      <section className="py-24 border-t border-slate-900 bg-slate-950/20 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <h2 className="text-3xl font-extrabold text-white tracking-tight sm:text-4xl">
              Customer Journey Timeline
            </h2>
            <p className="mt-4 text-slate-400 leading-relaxed text-sm">
              Follow Priya Sharma&apos;s support progression from onboarding to repeat transaction.
            </p>
          </div>

          {/* Timeline Nodes */}
          <div className="relative max-w-3xl mx-auto">
            {/* Central Vertical Connector */}
            <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-0.5 bg-slate-900 transform md:-translate-x-1/2" />

            <div className="space-y-12">
              
              {/* Event 1 */}
              <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between">
                <div className="md:w-5/12 text-left md:text-right pr-0 md:pr-8 pl-10 md:pl-0">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">January 2023</span>
                  <h4 className="text-xs font-bold text-white mt-1">Account Created</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5">Profile initialized under authenticated SSO node.</p>
                </div>
                <div className="absolute left-2 md:left-1/2 h-4 w-4 rounded-full bg-indigo-600 transform md:-translate-x-1/2 border-4 border-slate-950 z-10" />
                <div className="hidden md:block md:w-5/12" />
              </div>

              {/* Event 2 */}
              <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between">
                <div className="hidden md:block md:w-5/12" />
                <div className="absolute left-2 md:left-1/2 h-4 w-4 rounded-full bg-indigo-600 transform md:-translate-x-1/2 border-4 border-slate-950 z-10" />
                <div className="md:w-5/12 text-left pl-10 md:pl-8">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">February 2023</span>
                  <h4 className="text-xs font-bold text-white mt-1">First Purchase</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5">Platinum order transaction verified (₹99,999 checkout).</p>
                </div>
              </div>

              {/* Event 3 */}
              <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between">
                <div className="md:w-5/12 text-left md:text-right pr-0 md:pr-8 pl-10 md:pl-0">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">May 2023</span>
                  <h4 className="text-xs font-bold text-white mt-1">Support Request</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5">Ticket #1042 registered: refund requested for item sizing mismatch.</p>
                </div>
                <div className="absolute left-2 md:left-1/2 h-4 w-4 rounded-full bg-indigo-600 transform md:-translate-x-1/2 border-4 border-slate-950 z-10" />
                <div className="hidden md:block md:w-5/12" />
              </div>

              {/* Event 4 */}
              <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between">
                <div className="hidden md:block md:w-5/12" />
                <div className="absolute left-2 md:left-1/2 h-4 w-4 rounded-full bg-indigo-600 transform md:-translate-x-1/2 border-4 border-slate-950 z-10" />
                <div className="md:w-5/12 text-left pl-10 md:pl-8">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">May 2023</span>
                  <h4 className="text-xs font-bold text-white mt-1">Issue Resolved</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5">Ticket closed in under 4 minutes. CSAT logged.</p>
                </div>
              </div>

              {/* Event 5 */}
              <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between">
                <div className="md:w-5/12 text-left md:text-right pr-0 md:pr-8 pl-10 md:pl-0">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">June 2023</span>
                  <h4 className="text-xs font-bold text-white mt-1">Customer Rating: 5/5</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5">Positive survey returned; customer flagged as Platinum Loyalist.</p>
                </div>
                <div className="absolute left-2 md:left-1/2 h-4 w-4 rounded-full bg-green-500 transform md:-translate-x-1/2 border-4 border-slate-950 z-10" />
                <div className="hidden md:block md:w-5/12" />
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: KNOWLEDGE BASE INTELLIGENCE */}
      <section className="py-24 border-t border-slate-900 bg-slate-950/20 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <h2 className="text-3xl font-extrabold text-white tracking-tight sm:text-4xl">
              Knowledge Base Intelligence
            </h2>
            <p className="mt-4 text-slate-400 leading-relaxed text-sm">
              Visually follow how manuals and guides parse into context parameters to validate customer inquiries.
            </p>
          </div>

          <div className="border border-slate-900 bg-slate-900/10 rounded-3xl p-8 max-w-5xl mx-auto relative overflow-hidden flex flex-col md:flex-row justify-between items-center gap-12">
            
            {/* Input Sources */}
            <div className="flex flex-col gap-3 w-full md:w-52 shrink-0 z-10">
              <span className="text-[9px] text-slate-500 font-extrabold uppercase tracking-wider mb-1 px-1">Knowledge Sources</span>
              {["FAQ.pdf", "Refund Policy.pdf", "Shipping Guide.pdf", "Product Manual.pdf", "Warranty Guide.pdf"].map((doc, idx) => (
                <div 
                  key={idx} 
                  className="bg-slate-950 border border-slate-900 px-3 py-2 rounded-xl flex items-center gap-2 text-xs text-slate-300 font-bold"
                >
                  <FileText className="h-4 w-4 text-indigo-400 shrink-0" />
                  <span className="truncate">{doc}</span>
                </div>
              ))}
            </div>

            {/* Processing Node */}
            <div className="flex flex-col items-center shrink-0 z-10">
              <div className="relative flex items-center justify-center h-20 w-20">
                <div className="absolute inset-0 bg-indigo-500/10 rounded-full animate-ping" />
                <div className="h-14 w-14 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
                  <Database className="h-6 w-6 text-white" />
                </div>
              </div>
              <span className="text-[9px] text-slate-500 uppercase tracking-widest font-extrabold mt-3">Knowledge Base</span>
            </div>

            {/* Output Node Context */}
            <div className="flex flex-col gap-3 w-full md:w-56 shrink-0 z-10">
              <span className="text-[9px] text-slate-500 font-extrabold uppercase tracking-wider mb-1 px-1">Customer Context</span>
              {[
                { label: "Account History", val: "Priya Sharma, orders: 42" },
                { label: "Previous Conversations", val: "Refund requested on order 1042" },
                { label: "AI Analysis", val: "Assign priority resolution" }
              ].map((item, idx) => (
                <div key={idx} className="bg-slate-950 border border-slate-900 p-3 rounded-xl flex flex-col text-left">
                  <span className="text-[10px] font-bold text-white">{item.label}</span>
                  <span className="text-[9px] text-slate-500 mt-0.5 leading-normal">{item.val}</span>
                </div>
              ))}
            </div>

            {/* Connecting lines */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none hidden md:block opacity-20" viewBox="0 0 900 300">
              <path d="M 210 50 L 350 150 M 210 100 L 350 150 M 210 150 L 350 150 M 210 200 L 350 150" stroke="#6366f1" strokeWidth="1.5" strokeDasharray="3" />
              <path d="M 450 150 L 590 65 M 450 150 L 590 125 M 450 150 L 590 195" stroke="#a855f7" strokeWidth="1.5" strokeDasharray="3" />
            </svg>

          </div>
        </div>
      </section>

      {/* SECTION 8: CUSTOMER ANALYTICS */}
      <section id="analytics" className="py-24 border-t border-slate-900 bg-slate-950/40 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <h2 className="text-3xl font-extrabold text-white tracking-tight sm:text-4xl">
              Enterprise Customer Analytics
            </h2>
            <p className="mt-4 text-slate-400 leading-relaxed text-sm">
              Review ticket categories, customer retention curves, and response times in real time.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-12 items-center max-w-5xl mx-auto">
            
            {/* Top Issue Categories (Chart 1) */}
            <div className="bg-slate-900/30 border border-slate-900 p-6 rounded-2xl">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wide mb-6">Top Issue Categories</h3>
              <div className="space-y-4">
                {[
                  { cat: "Refunds", percent: 32, val: "32%", color: "bg-indigo-500" },
                  { cat: "Account Issues", percent: 24, val: "24%", color: "bg-purple-500" },
                  { cat: "Shipping", percent: 18, val: "18%", color: "bg-pink-500" },
                  { cat: "Billing", percent: 15, val: "15%", color: "bg-blue-500" },
                  { cat: "Technical Issues", percent: 11, val: "11%", color: "bg-slate-700" }
                ].map((item, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-[10px] font-bold">
                      <span className="text-slate-400">{item.cat}</span>
                      <span className="text-white">{item.val}</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: "0%" }}
                        whileInView={{ width: `${item.percent}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 1, delay: idx * 0.05 }}
                        className={`h-full ${item.color} rounded-full`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* CSAT Metrics trends */}
            <div className="bg-slate-900/30 border border-slate-900 p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wide mb-4">Customer Satisfaction Rate</h3>
                <p className="text-xs text-slate-500 leading-normal mb-6">
                  Satisfaction metrics grew consistently following the deployment of AssistFlow AI&apos;s Grounded Knowledge Base Indexer.
                </p>
              </div>

              <div className="space-y-4 border-t border-slate-900 pt-4 text-[10px] font-medium text-slate-400">
                <div className="flex justify-between">
                  <span>Customer Retention Index:</span>
                  <span className="text-white font-bold">98.4%</span>
                </div>
                <div className="flex justify-between">
                  <span>Repeat Customer Rate:</span>
                  <span className="text-white font-bold">88.2%</span>
                </div>
                <div className="flex justify-between">
                  <span>SLA Response Rate:</span>
                  <span className="text-green-400 font-bold">99.8% Success</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* SECTION 9: LIVE ACTIVITY FEED */}
      <section className="py-24 border-t border-slate-900 bg-slate-950/20 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            
            {/* Left Box text */}
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-indigo-500/20 bg-indigo-500/5 text-indigo-400 text-xs font-semibold mb-6">
                Activity Feed
              </div>
              <h2 className="text-3xl font-extrabold text-white tracking-tight sm:text-4xl">
                Real-time Support Operations Feed
              </h2>
              <p className="mt-4 text-slate-400 leading-relaxed text-sm">
                Monitor incoming tickets, resolved inquiries, survey ratings, and vector indexing operations as they are parsed and stored in your dashboard database.
              </p>
            </div>

            {/* Right Box: Auto Updating Activities */}
            <div className="bg-slate-900/30 border border-slate-900 rounded-2xl p-6 min-h-[320px] flex flex-col justify-between relative overflow-hidden">
              <div className="absolute top-4 right-6 text-[9px] text-slate-500 uppercase tracking-widest font-extrabold">
                Live Feed
              </div>

              <div className="space-y-3 mt-8 flex-grow">
                <AnimatePresence initial={false}>
                  {activities.map((act) => (
                    <motion.div
                      key={act.id}
                      initial={{ opacity: 0, height: 0, x: -10 }}
                      animate={{ opacity: 1, height: "auto", x: 0 }}
                      exit={{ opacity: 0, height: 0, x: 10 }}
                      transition={{ duration: 0.3 }}
                      className="bg-slate-950 border border-slate-900 px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {act.type === "new_ticket" && <span className="h-1.5 w-1.5 rounded-full bg-blue-500 shrink-0" />}
                        {act.type === "resolved" && <span className="h-1.5 w-1.5 rounded-full bg-green-500 shrink-0 animate-pulse" />}
                        {act.type === "survey" && <span className="h-1.5 w-1.5 rounded-full bg-yellow-500 shrink-0" />}
                        {act.type === "kb" && <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 shrink-0" />}
                        {act.type === "ai" && <span className="h-1.5 w-1.5 rounded-full bg-purple-500 shrink-0 animate-ping" />}
                        <span className="text-xs font-medium text-slate-300 truncate">{act.text}</span>
                      </div>
                      <span className="text-[9px] text-slate-500 font-bold shrink-0">{act.time}</span>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-24 border-t border-slate-900 bg-slate-950/40 relative">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 relative">
          
          <div className="bg-gradient-to-tr from-indigo-950 via-slate-900 to-purple-950 border border-indigo-500/20 rounded-3xl p-8 md:p-16 text-center relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/10 rounded-full blur-[100px] pointer-events-none" />
            
            <h2 className="text-3xl font-extrabold text-white tracking-tight sm:text-4xl max-w-2xl mx-auto leading-normal">
              Transform Customer Support Into Customer Success
            </h2>
            <p className="mt-4 text-slate-400 leading-relaxed text-sm max-w-xl mx-auto">
              Give your support team the intelligence they need to resolve issues faster, improve satisfaction, and understand every customer.
            </p>
            
            <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center font-semibold text-xs">
              <Link
                href="/register"
                className="bg-indigo-600 hover:bg-indigo-500 text-white py-3.5 px-8 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 active:scale-[0.98] transition-all"
              >
                Launch AssistFlow AI
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/register"
                className="bg-slate-950 border border-slate-800 hover:bg-slate-900 text-slate-300 hover:text-white py-3.5 px-8 rounded-xl flex items-center justify-center gap-2 active:scale-[0.98] transition-all shadow-md"
              >
                Explore Platform
              </Link>
            </div>
          </div>

        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-900 bg-slate-950 py-16 text-xs text-slate-500 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-12">
            
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Activity className="h-5 w-5 text-indigo-500" />
                <span className="font-bold text-sm text-white">AssistFlow AI</span>
              </div>
              <p className="text-slate-400 leading-relaxed max-w-xs text-left">
                Customer Support Powered by Intelligence. Combining ticket management, customer 360 profiles, and automated AI insight metrics.
              </p>
            </div>

            <div className="flex flex-wrap gap-8 text-sm font-medium text-slate-400">
              <a href="#customer-360" className="hover:text-white transition-colors">Dashboard</a>
              <a href="#customer-360" className="hover:text-white transition-colors">Customer Management</a>
              <a href="#tickets" className="hover:text-white transition-colors">Ticket Center</a>
              <a href="#analytics" className="hover:text-white transition-colors">Analytics</a>
              <a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">Documentation</a>
              <a href="mailto:support@assistflow.ai" className="hover:text-white transition-colors">Contact</a>
            </div>

            <div className="text-right">
              <p className="text-slate-400 font-bold">Indhu Priya Yanamala</p>
              <p className="text-[10px] text-slate-600 mt-0.5">Lead Architect & Engineer</p>
            </div>

          </div>

          <div className="border-t border-slate-900 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p>© {new Date().getFullYear()} AssistFlow AI. All rights reserved. Self-contained local vector storage.</p>
            <div className="flex gap-4">
              <span className="hover:text-slate-300 cursor-pointer">Privacy Policy</span>
              <span className="hover:text-slate-300 cursor-pointer">Terms of Service</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
