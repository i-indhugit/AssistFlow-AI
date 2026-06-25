"use client";

import React, { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getTickets, createTicket, updateTicket, deleteTicket } from "@/services/tickets";
import { Ticket, TicketStatus, TicketPriority } from "@/types/ticket";
import { motion, AnimatePresence } from "framer-motion";
import {
  Ticket as TicketIcon,
  Plus,
  X,
  AlertTriangle,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  Calendar,
  Trash2,
  Info,
  MessageSquare,
  Send,
  ArrowRight,
  User as UserIcon,
  Bot
} from "lucide-react";

// ─── Toast ────────────────────────────────────────────────────────────────────
function Toast({ message, type, onClose }: { message: string; type: "success" | "error"; onClose: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -20, scale: 0.96 }}
      transition={{ duration: 0.2 }}
      className={`fixed top-6 right-6 z-[9999] flex items-center gap-3 px-5 py-4 rounded-2xl shadow-2xl border backdrop-blur-md text-sm font-semibold max-w-sm ${
        type === "success"
          ? "bg-emerald-950/90 border-emerald-500/30 text-emerald-300"
          : "bg-red-950/90 border-red-500/30 text-red-300"
      }`}
    >
      {type === "success" ? (
        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
      ) : (
        <AlertTriangle className="h-5 w-5 shrink-0 text-red-400" />
      )}
      <span className="flex-1">{message}</span>
      <button onClick={onClose} className="shrink-0 hover:opacity-70 transition-opacity">
        <X className="h-4 w-4" />
      </button>
    </motion.div>
  );
}

// ─── Badge helpers ─────────────────────────────────────────────────────────────
const statusConfig: Record<TicketStatus, { label: string; icon: React.ElementType; classes: string }> = {
  open:                 { label: "Open",                 icon: Info,          classes: "bg-blue-500/10 border-blue-500/25 text-blue-400" },
  in_progress:          { label: "In Progress",          icon: Clock,         classes: "bg-orange-500/10 border-orange-500/25 text-orange-400" },
  resolved:             { label: "Resolved",             icon: CheckCircle2,  classes: "bg-emerald-500/10 border-emerald-500/25 text-emerald-400" },
  closed:               { label: "Closed",               icon: XCircle,       classes: "bg-slate-500/10 border-slate-500/25 text-slate-400" },
  escalated:            { label: "Escalated",            icon: AlertTriangle, classes: "bg-red-500/10 border-red-500/25 text-red-400" },
  waiting_for_customer: { label: "Waiting for Customer", icon: Clock,         classes: "bg-cyan-500/10 border-cyan-500/25 text-cyan-400" },
};

const priorityConfig: Record<TicketPriority, { label: string; classes: string; dot: string }> = {
  low:      { label: "Low",      classes: "bg-slate-500/10 border-slate-500/20 text-slate-400",    dot: "bg-slate-400" },
  medium:   { label: "Medium",   classes: "bg-blue-500/10 border-blue-500/20 text-blue-400",       dot: "bg-blue-400" },
  high:     { label: "High",     classes: "bg-amber-500/10 border-amber-500/20 text-amber-400",    dot: "bg-amber-400" },
  critical: { label: "Critical", classes: "bg-red-500/10 border-red-500/20 text-red-400",          dot: "bg-red-500 animate-pulse" },
};

function StatusBadge({ status }: { status: TicketStatus }) {
  const cfg = statusConfig[status] ?? statusConfig.open;
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold ${cfg.classes}`}>
      <Icon className="h-3.5 w-3.5" />
      {cfg.label}
    </span>
  );
}

function PriorityBadge({ priority }: { priority: TicketPriority }) {
  const cfg = priorityConfig[priority] ?? priorityConfig.medium;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold ${cfg.classes}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}

// ─── Raise Ticket Modal ───────────────────────────────────────────────────────
interface RaiseTicketModalProps {
  onClose: () => void;
  prefillTitle?: string;
  prefillDescription?: string;
  prefillConversationId?: string;
}

function RaiseTicketModal({ onClose, prefillTitle = "", prefillDescription = "", prefillConversationId }: RaiseTicketModalProps) {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState(prefillTitle);
  const [description, setDescription] = useState(prefillDescription);
  const [priority, setPriority] = useState<TicketPriority>("medium");
  const [errors, setErrors] = useState<{ title?: string; description?: string }>({});

  const mutation = useMutation({
    mutationFn: () => createTicket({ title, customer_question: description, priority, conversation_id: prefillConversationId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      queryClient.invalidateQueries({ queryKey: ["document-stats"] });
      queryClient.invalidateQueries({ queryKey: ["analytics-overview"] });
      onClose();
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: typeof errors = {};
    if (!title.trim()) newErrors.title = "A summary title is required.";
    if (!description.trim()) newErrors.description = "A description is required.";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    mutation.mutate();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="relative w-full max-w-lg bg-slate-950 border border-slate-900 rounded-2xl shadow-2xl overflow-hidden z-10"
      >
        <div className="p-6 border-b border-slate-900 flex justify-between items-center bg-slate-900/10">
          <div className="flex items-center gap-2">
            <TicketIcon className="h-5 w-5 text-indigo-400" />
            <h3 className="text-md font-bold text-white">Raise Support Ticket</h3>
          </div>
          <button
            onClick={onClose}
            className="h-8 w-8 rounded-lg hover:bg-slate-900 border border-transparent hover:border-slate-800 flex items-center justify-center text-slate-400 hover:text-white transition-all"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label htmlFor="ticket-title" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Subject Summary
            </label>
            <input
              id="ticket-title"
              type="text"
              value={title}
              onChange={(e) => { setTitle(e.target.value); setErrors(prev => ({ ...prev, title: undefined })); }}
              placeholder="e.g. Refund request for order #54821"
              className="w-full bg-slate-950 border border-slate-900 rounded-xl py-3 px-4 text-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all"
            />
            {errors.title && <p className="text-red-400 text-[10px] mt-1.5 font-semibold">{errors.title}</p>}
          </div>

          <div>
            <label htmlFor="ticket-desc" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Explain the Issue
            </label>
            <textarea
              id="ticket-desc"
              rows={4}
              value={description}
              onChange={(e) => { setDescription(e.target.value); setErrors(prev => ({ ...prev, description: undefined })); }}
              placeholder="Please provide details about your concern so our team can resolve it efficiently..."
              className="w-full bg-slate-950 border border-slate-900 rounded-xl py-3 px-4 text-slate-200 text-xs placeholder-slate-650 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all resize-none"
            />
            {errors.description && <p className="text-red-400 text-[10px] mt-1.5 font-semibold">{errors.description}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
              Urgency / Priority
            </label>
            <div className="grid grid-cols-4 gap-2">
              {(["low", "medium", "high", "critical"] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`py-2 text-xs font-bold rounded-lg border capitalize transition-all ${
                    priority === p
                      ? "bg-indigo-600/20 text-indigo-400 border-indigo-500/50"
                      : "bg-slate-950 border-slate-900 text-slate-400 hover:text-white"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-900 pt-4 mt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-900 text-slate-400 hover:text-white hover:bg-slate-900 text-xs font-bold transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={mutation.isPending}
              className="flex items-center gap-1.5 px-5 py-2.5 bg-gradient-to-r from-primary to-secondary text-white text-xs font-bold rounded-xl transition-all disabled:opacity-50 shadow-md shadow-primary/10 active:scale-95 cursor-pointer"
            >
              {mutation.isPending ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  Create Ticket
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

// ─── Main TicketsDashboard Component ─────────────────────────────────────────
export default function TicketsDashboard() {
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  
  // Audited selected ticket details drawer
  const [activeTicketId, setActiveTicketId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Local state to simulate conversation logs inside tickets
  const [localConversations, setLocalConversations] = useState<Record<string, Array<{ sender: "user" | "agent"; content: string; time: string }>>>({});

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const { data: tickets = [], isLoading } = useQuery({
    queryKey: ["tickets"],
    queryFn: getTickets,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: TicketStatus }) =>
      updateTicket(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      showToast("Ticket status updated successfully.", "success");
    },
    onError: () => showToast("Failed to update ticket status.", "error"),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteTicket,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      setActiveTicketId(null);
      showToast("Ticket deleted successfully.", "success");
    },
    onError: () => showToast("Failed to delete ticket.", "error"),
  });

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  // Derived counts
  const counts = {
    open: tickets.filter((t) => t.status === "open").length,
    in_progress: tickets.filter((t) => t.status === "in_progress").length,
    resolved: tickets.filter((t) => t.status === "resolved").length,
    closed: tickets.filter((t) => t.status === "closed").length,
  };

  const activeTicket = tickets.find(t => t.id === activeTicketId);

  // Initialize/retrieve simulated log for selected ticket
  const getTicketLog = (t: Ticket) => {
    if (localConversations[t.id]) return localConversations[t.id];
    
    // Seed message log based on ticket description
    const dateFormatted = new Date(t.created_at).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
    const seed = [
      { sender: "user" as const, content: t.customer_question, time: dateFormatted },
      { 
        sender: "agent" as const, 
        content: `Hi Priya, we have received your support request regarding "${t.title}". We have escalated it to our support desk with ${t.priority} priority and are indexing relevant knowledge entries to resolve it.`, 
        time: "Just now" 
      }
    ];
    return seed;
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !activeTicketId || !activeTicket) return;

    const timeString = new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
    const userMsg = { sender: "user" as const, content: replyText, time: timeString };

    const currentLog = getTicketLog(activeTicket);
    const updatedLog = [...currentLog, userMsg];

    setLocalConversations(prev => ({ ...prev, [activeTicketId]: updatedLog }));
    setReplyText("");

    // Update status to in_progress if currently open
    if (activeTicket.status === "open") {
      updateMutation.mutate({ id: activeTicketId, status: "in_progress" });
    }

    // Trigger mock agent auto-reply after 1.5 seconds
    setTimeout(() => {
      const agentMsg = {
        sender: "agent" as const,
        content: "Thank you for the update. Our staff is actively reviewing this request. We will notify you here when the ticket status updates.",
        time: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
      };
      setLocalConversations(prev => ({
        ...prev,
        [activeTicketId]: [...updatedLog, agentMsg]
      }));
    }, 1500);
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [localConversations, activeTicketId]);

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8 relative">
      {/* Toast */}
      <AnimatePresence>
        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      </AnimatePresence>

      {/* Raise Ticket Modal */}
      <AnimatePresence>
        {showModal && (
          <RaiseTicketModal
            onClose={() => {
              setShowModal(false);
              showToast("Ticket raised successfully!", "success");
            }}
          />
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
            My Support Tickets
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Review your support log, check active ticket progress, chat with agents, or close resolved cases.
          </p>
        </div>
        <button
          id="raise-ticket-btn"
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-primary to-secondary text-white text-sm font-semibold rounded-xl shadow-lg shadow-primary/10 transition-all active:scale-[0.98] shrink-0 cursor-pointer"
        >
          <Plus className="h-4.5 w-4.5" />
          Raise Ticket
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {([
          { key: "open",        label: "Open",        color: "text-blue-400 border-blue-500/10" },
          { key: "in_progress", label: "In Progress", color: "text-orange-400 border-orange-500/10" },
          { key: "resolved",    label: "Resolved",    color: "text-emerald-400 border-emerald-500/10" },
          { key: "closed",      label: "Closed",      color: "text-slate-400 border-slate-500/10" },
        ] as const).map(({ key, label, color }) => (
          <div
            key={key}
            className="bg-slate-900/30 border rounded-2xl p-5 border-slate-900/60 hover:border-slate-800 transition-all"
          >
            <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">{label}</p>
            <h3 className={`text-3xl font-bold mt-1.5 ${color}`}>
              {isLoading ? <Loader2 className="h-5 w-5 animate-spin text-slate-600" /> : counts[key]}
            </h3>
          </div>
        ))}
      </div>

      {/* Tickets List */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="p-16 flex flex-col items-center justify-center gap-3 bg-slate-900/20 border border-slate-900 rounded-2xl">
            <Loader2 className="h-6 w-6 text-slate-600 animate-spin" />
            <span className="text-xs text-slate-500">Loading your tickets...</span>
          </div>
        ) : tickets.length === 0 ? (
          <div className="p-16 text-center flex flex-col items-center justify-center gap-4 bg-slate-900/20 border border-slate-900 rounded-2xl">
            <div className="h-16 w-16 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-center">
              <TicketIcon className="h-7 w-7 text-slate-700" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-400">No support tickets found</p>
              <p className="text-xs text-slate-600 mt-1">If you have any billing, refund, or warranty issues, please create a ticket.</p>
            </div>
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 hover:bg-indigo-600/20 text-xs font-bold rounded-xl transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Raise Support Ticket
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {tickets.map((t) => (
              <div
                key={t.id}
                className="bg-slate-900/30 border border-slate-900 hover:border-slate-800 rounded-2xl p-6 transition-all duration-300 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex justify-between items-start gap-4">
                    <span className="font-mono text-[10px] text-slate-600">#{t.id.substring(0, 8)}</span>
                    <div className="flex gap-2">
                      <PriorityBadge priority={t.priority as TicketPriority} />
                      <StatusBadge status={t.status as TicketStatus} />
                    </div>
                  </div>

                  <h3 className="text-sm font-bold text-white mt-3 leading-snug">{t.title}</h3>
                  <p className="text-xs text-slate-400 mt-1.5 leading-relaxed line-clamp-2">{t.customer_question}</p>
                </div>

                <div className="flex items-center justify-between border-t border-slate-900/60 pt-4 mt-2 text-xs">
                  <span className="text-[10px] text-slate-500 flex items-center gap-1.5 font-semibold">
                    <Calendar className="h-3.5 w-3.5" />
                    Opened {new Date(t.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setActiveTicketId(t.id)}
                      className="px-3.5 py-2 bg-slate-950/60 hover:bg-slate-900 border border-slate-850 hover:border-slate-800 text-[11px] font-bold text-indigo-400 rounded-xl transition-all"
                    >
                      View Ticket & Chat
                    </button>
                    {t.status !== "closed" && t.status !== "resolved" && (
                      <button
                        onClick={() => updateMutation.mutate({ id: t.id, status: "closed" })}
                        className="px-3.5 py-2 bg-slate-950/60 hover:bg-red-950/10 border border-slate-850 hover:border-red-900/20 text-[11px] font-bold text-slate-400 hover:text-red-400 rounded-xl transition-all"
                      >
                        Close Ticket
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Sliding Ticket Detail Drawer */}
      <AnimatePresence>
        {activeTicketId && activeTicket && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40"
              onClick={() => setActiveTicketId(null)}
            />

            {/* Drawer */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-lg bg-slate-950 border-l border-slate-900 z-50 flex flex-col"
            >
              {/* Header */}
              <header className="p-6 border-b border-slate-900 flex justify-between items-center bg-slate-900/10 shrink-0">
                <div className="min-w-0">
                  <span className="font-mono text-[9px] text-slate-600 block">Ticket #{activeTicket.id.substring(0, 8)}</span>
                  <h3 className="text-xs font-bold text-white truncate mt-1 leading-snug">{activeTicket.title}</h3>
                  <div className="flex gap-2 mt-2">
                    <PriorityBadge priority={activeTicket.priority as TicketPriority} />
                    <StatusBadge status={activeTicket.status as TicketStatus} />
                  </div>
                </div>
                <button
                  onClick={() => setActiveTicketId(null)}
                  className="h-8 w-8 rounded-lg hover:bg-slate-900 border border-transparent hover:border-slate-800 flex items-center justify-center text-slate-400 hover:text-white transition-all"
                >
                  <X className="h-4 w-4" />
                </button>
              </header>

              {/* Chat Thread */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {getTicketLog(activeTicket).map((msg, index) => {
                  const isUser = msg.sender === "user";
                  return (
                    <div key={index} className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}>
                      {!isUser && (
                        <div className="h-7 w-7 rounded-lg bg-indigo-950 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0 shadow-md">
                          <Bot className="h-4 w-4" />
                        </div>
                      )}
                      <div className={`flex flex-col gap-1.5 max-w-[80%] ${isUser ? "items-end" : "items-start"}`}>
                        <div className={`p-3.5 rounded-2xl text-xs leading-relaxed border font-medium ${
                          isUser
                            ? "bg-indigo-600 text-white border-indigo-500/20"
                            : "bg-slate-900/60 text-slate-200 border-slate-900"
                        }`}>
                          {msg.content}
                        </div>
                        <span className="text-[9px] text-slate-500 font-bold px-1.5">{msg.time}</span>
                      </div>
                      {isUser && (
                        <div className="h-7 w-7 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 shrink-0 shadow-md">
                          <UserIcon className="h-4 w-4" />
                        </div>
                      )}
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input or Closed Alert */}
              <footer className="p-4 border-t border-slate-900 bg-slate-950 shrink-0">
                {activeTicket.status === "closed" || activeTicket.status === "resolved" ? (
                  <div className="p-3 bg-slate-900/50 border border-slate-900 rounded-xl text-center text-xs text-slate-500 font-semibold flex items-center justify-center gap-1.5">
                    <XCircle className="h-4 w-4 text-slate-600" />
                    <span>This ticket is {activeTicket.status}. Re-open this ticket to send messages.</span>
                  </div>
                ) : (
                  <form onSubmit={handleSendReply} className="flex gap-2">
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Add a message to this support thread..."
                      className="flex-1 bg-slate-950 border border-slate-900 focus:border-indigo-500/50 hover:border-slate-850 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none transition-all"
                    />
                    <button
                      type="submit"
                      disabled={!replyText.trim()}
                      className="bg-indigo-650 hover:bg-indigo-600 text-white h-10 w-10 rounded-xl flex items-center justify-center transition-all active:scale-95 shrink-0 cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </form>
                )}
              </footer>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
