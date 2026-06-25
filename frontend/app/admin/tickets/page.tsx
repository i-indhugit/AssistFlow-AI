"use client";

import React, { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/services/api";
import { getTickets, updateTicket, getTicketMessages, createTicketMessage, deleteTicket } from "@/services/tickets";
import { Ticket, TicketStatus, TicketPriority, UpdateTicketPayload, TicketMessage } from "@/types/ticket";
import { 
  Users, 
  Ticket as TicketIcon, 
  HelpCircle, 
  TrendingUp, 
  Database, 
  Clock, 
  User as UserIcon, 
  Send,
  RefreshCw,
  Search,
  Lock,
  X,
  Plus,
  Trash2,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  LayoutGrid,
  List
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { formatIndianDate } from "@/lib/formatters";

export default function AdminTicketsPage() {
  const queryClient = useQueryClient();
  const [viewMode, setViewMode] = useState<"table" | "kanban">("table");
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  
  // Filters
  const [ticketSearch, setTicketSearch] = useState("");
  const [ticketPriorityFilter, setTicketPriorityFilter] = useState("all");
  const [ticketStatusFilter, setTicketStatusFilter] = useState("all");
  
  // Triage state
  const [adminReplyText, setAdminReplyText] = useState("");
  const [internalNotesText, setInternalNotesText] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  // 1. Fetch Tickets
  const { data: tickets = [], isLoading: isTicketsLoading } = useQuery({
    queryKey: ["admin_tickets"],
    queryFn: getTickets
  });

  // 2. Fetch Chat Messages for selected ticket
  const { data: messages = [], isLoading: isMessagesLoading } = useQuery({
    queryKey: ["admin_ticket_messages", selectedTicketId],
    queryFn: () => getTicketMessages(selectedTicketId!),
    enabled: !!selectedTicketId,
    refetchInterval: 5000 // Poll active ticket messages every 5s
  });

  // Auto-scroll inside chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const activeTicket = tickets.find(t => t.id === selectedTicketId);
  useEffect(() => {
    if (activeTicket) {
      setTimeout(() => {
        setInternalNotesText(activeTicket.internal_notes || "");
      }, 0);
    }
  }, [selectedTicketId, activeTicket]);

  // Mutations
  const updateTicketMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateTicketPayload }) => updateTicket(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin_tickets"] });
      queryClient.invalidateQueries({ queryKey: ["admin_stats"] });
    }
  });

  const sendReplyMutation = useMutation({
    mutationFn: ({ id, content }: { id: string; content: string }) => createTicketMessage(id, { content }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin_ticket_messages", selectedTicketId] });
      setAdminReplyText("");
      // Mark ticket in_progress if open
      if (activeTicket?.status === "open") {
        updateTicketMutation.mutate({ id: selectedTicketId!, payload: { status: "in_progress" } });
      }
    }
  });

  const deleteTicketMutation = useMutation({
    mutationFn: deleteTicket,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin_tickets"] });
      setSelectedTicketId(null);
      alert("Ticket deleted successfully.");
    }
  });

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminReplyText.trim() || !selectedTicketId) return;
    sendReplyMutation.mutate({ id: selectedTicketId, content: adminReplyText });
  };

  const saveInternalNotes = () => {
    if (!selectedTicketId) return;
    updateTicketMutation.mutate({ 
      id: selectedTicketId, 
      payload: { internal_notes: internalNotesText } 
    }, {
      onSuccess: () => {
        alert("Internal notes updated successfully.");
      }
    });
  };

  // Filtered ticket lists
  const filteredTickets = tickets.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(ticketSearch.toLowerCase()) || 
                          t.customer_question.toLowerCase().includes(ticketSearch.toLowerCase()) ||
                          t.id.substring(0, 8).includes(ticketSearch);
    const matchesPriority = ticketPriorityFilter === "all" || t.priority === ticketPriorityFilter;
    const matchesStatus = ticketStatusFilter === "all" || t.status === ticketStatusFilter;
    return matchesSearch && matchesPriority && matchesStatus;
  });

  const getPriorityColor = (p: TicketPriority) => {
    switch (p) {
      case "low": return "text-slate-400 bg-slate-500/10 border-slate-900";
      case "medium": return "text-blue-400 bg-blue-500/10 border-blue-900/40";
      case "high": return "text-amber-400 bg-amber-500/10 border-amber-900/40";
      case "critical": return "text-red-400 bg-red-500/10 border-red-900/40 animate-pulse";
    }
  };

  const getStatusColor = (s: TicketStatus) => {
    switch (s) {
      case "open": return "text-blue-400 border-blue-500/20 bg-blue-500/5";
      case "in_progress": return "text-orange-400 border-orange-500/20 bg-orange-500/5";
      case "waiting_for_customer": return "text-cyan-400 border-cyan-500/20 bg-cyan-500/5";
      case "escalated": return "text-red-400 border-red-500/20 bg-red-500/5";
      case "resolved": return "text-emerald-400 border-emerald-500/20 bg-emerald-500/5";
      case "closed": return "text-slate-500 border-slate-900 bg-slate-950/40";
    }
  };

  // Kanban status columns list
  const kColumns: Array<{ id: TicketStatus; label: string; dot: string }> = [
    { id: "open", label: "Open Inbox", dot: "bg-blue-500" },
    { id: "in_progress", label: "In Progress", dot: "bg-orange-500" },
    { id: "waiting_for_customer", label: "Pending Customer", dot: "bg-cyan-500" },
    { id: "resolved", label: "Resolved", dot: "bg-emerald-500" }
  ];

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8 text-white h-[calc(100vh-4rem)] md:h-screen flex flex-col min-h-0">
      
      {/* Title Header with Switch Views toggle */}
      <div className="flex justify-between items-center shrink-0 border-b border-slate-900 pb-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
            Ticket Management Queue
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Assign agents, resolve issues, and track customer communication SLA compliance.
          </p>
        </div>

        {/* View Toggles */}
        <div className="flex bg-slate-900/60 border border-slate-850 rounded-xl p-1 font-semibold text-xs shrink-0">
          <button
            onClick={() => setViewMode("table")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              viewMode === "table" ? "bg-indigo-650 text-white" : "text-slate-450 hover:text-white"
            }`}
          >
            <List className="h-3.5 w-3.5" />
            <span>Table View</span>
          </button>
          <button
            onClick={() => setViewMode("kanban")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              viewMode === "kanban" ? "bg-indigo-650 text-white" : "text-slate-450 hover:text-white"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>Kanban Board</span>
          </button>
        </div>
      </div>

      {/* Global Filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 bg-slate-900/10 border border-slate-900 p-4 rounded-2xl shrink-0">
        <div className="relative">
          <input
            type="text"
            value={ticketSearch}
            onChange={(e) => setTicketSearch(e.target.value)}
            placeholder="Search tickets by subject, description, ID..."
            className="w-full bg-slate-950 border border-slate-900 focus:border-indigo-500/50 hover:border-slate-850 rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder-slate-650 focus:outline-none"
          />
          <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-600" />
        </div>

        <select
          value={ticketPriorityFilter}
          onChange={(e) => setTicketPriorityFilter(e.target.value)}
          className="bg-slate-950 border border-slate-900 rounded-xl p-2.5 text-xs text-slate-400 font-semibold cursor-pointer focus:outline-none"
        >
          <option value="all">All Priorities</option>
          <option value="low">Low Priority</option>
          <option value="medium">Medium Priority</option>
          <option value="high">High Priority</option>
          <option value="critical">Critical Priority</option>
        </select>

        <select
          value={ticketStatusFilter}
          onChange={(e) => setTicketStatusFilter(e.target.value)}
          className="bg-slate-950 border border-slate-900 rounded-xl p-2.5 text-xs text-slate-400 font-semibold cursor-pointer focus:outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="waiting_for_customer">Waiting for Customer</option>
          <option value="escalated">Escalated</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>

        <div className="flex items-center justify-end text-[10px] text-slate-500 font-extrabold uppercase tracking-wider pr-1">
          Queue Size: {filteredTickets.length} Items
        </div>
      </div>

      {/* Main Workspace: Left content, Right detail pane */}
      <div className="flex-grow flex gap-6 overflow-hidden min-h-0">
        
        {/* Left Side: Table or Kanban */}
        <div className="flex-grow overflow-y-auto min-w-0 pr-1">
          
          {/* 1. TABLE VIEW */}
          {viewMode === "table" && (
            <div className="rounded-2xl border border-slate-900 bg-slate-950/20 overflow-hidden">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-900 text-[9px] text-slate-500 font-extrabold uppercase tracking-wider bg-slate-950/20">
                    <th className="p-4">Ticket Details</th>
                    <th className="p-4">Priority</th>
                    <th className="p-4">Current Status</th>
                    <th className="p-4">Assigned Agent</th>
                    <th className="p-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {isTicketsLoading ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-500 font-semibold">
                        <Clock className="h-5 w-5 animate-spin mx-auto text-indigo-500 mb-2" />
                        Loading support logs...
                      </td>
                    </tr>
                  ) : filteredTickets.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-700 italic">
                        No support tickets found in this queue.
                      </td>
                    </tr>
                  ) : (
                    filteredTickets.map((t: Ticket) => (
                      <tr 
                        key={t.id} 
                        className={`border-b border-slate-900/40 hover:bg-slate-900/10 transition-colors cursor-pointer ${
                          selectedTicketId === t.id ? "bg-slate-900/25" : ""
                        }`}
                        onClick={() => setSelectedTicketId(t.id)}
                      >
                        <td className="p-4">
                          <span className="font-mono text-[9px] text-slate-605 block">#{t.id.substring(0, 8)}</span>
                          <span className="font-bold text-white block mt-0.5 max-w-[300px] truncate">{t.title}</span>
                          <span className="text-[9px] text-slate-500 font-bold block mt-1">Category: {t.category.toUpperCase()}</span>
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold capitalize ${getPriorityColor(t.priority)}`}>
                            {t.priority}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold border capitalize ${getStatusColor(t.status)}`}>
                            {t.status.replace("_", " ")}
                          </span>
                        </td>
                        <td className="p-4 text-slate-400 font-semibold">
                          {t.assigned_to || "Queue Unassigned"}
                        </td>
                        <td className="p-4 text-right">
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedTicketId(t.id);
                            }}
                            className="px-3.5 py-1.5 bg-slate-950 border border-slate-850 hover:border-slate-800 text-[10px] font-bold text-indigo-400 rounded-lg transition-colors cursor-pointer"
                          >
                            Triage & Chat
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* 2. KANBAN VIEW */}
          {viewMode === "kanban" && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-stretch h-full">
              {kColumns.map((col) => {
                const colTickets = filteredTickets.filter(t => t.status === col.id);
                return (
                  <div key={col.id} className="bg-slate-900/10 border border-slate-900 rounded-2xl p-4 flex flex-col h-full min-h-[350px]">
                    <div className="flex items-center justify-between border-b border-slate-900 pb-3 mb-4 shrink-0">
                      <span className="text-xs font-extrabold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                        <span className={`h-2 w-2 rounded-full ${col.dot}`} />
                        {col.label}
                      </span>
                      <span className="text-[10px] text-slate-500 font-extrabold bg-slate-950 border border-slate-900 px-1.5 py-0.5 rounded">
                        {colTickets.length}
                      </span>
                    </div>

                    <div className="flex-grow overflow-y-auto space-y-3 pr-1">
                      {colTickets.map((t) => (
                        <div
                          key={t.id}
                          onClick={() => setSelectedTicketId(t.id)}
                          className={`bg-slate-950 border p-4 rounded-xl space-y-3 transition-all cursor-pointer text-xs ${
                            selectedTicketId === t.id 
                              ? "border-indigo-500/50 shadow-md shadow-indigo-650/5" 
                              : "border-slate-900 hover:border-slate-800"
                          }`}
                        >
                          <div className="flex justify-between items-center">
                            <span className="font-mono text-[9px] text-slate-600 font-semibold">#{t.id.substring(0, 8)}</span>
                            <span className={`px-1.5 py-0.25 rounded text-[9px] font-bold capitalize ${getPriorityColor(t.priority)}`}>
                              {t.priority}
                            </span>
                          </div>
                          <h4 className="font-bold text-white line-clamp-2 leading-snug">{t.title}</h4>
                          <div className="flex justify-between items-center text-[9px] text-slate-550 border-t border-slate-900 pt-2">
                            <span>{t.assigned_to || "Unassigned"}</span>
                            <span>{t.category}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </div>

        {/* Right Side: Detailed chat thread & triage controls */}
        <aside className="w-96 shrink-0 flex flex-col bg-slate-900/10 border border-slate-900 rounded-2xl overflow-hidden min-h-0">
          {selectedTicketId && activeTicket ? (
            <div className="flex-1 flex flex-col min-h-0">
              
              {/* Triage tabs selectors */}
              <div className="flex-1 flex flex-col min-h-0 overflow-y-auto p-4 space-y-6">
                {/* Header */}
                <div className="border-b border-slate-900 pb-3 flex justify-between items-start">
                  <div>
                    <span className="text-[8px] font-mono text-slate-500">TICKET: #{activeTicket.id}</span>
                    <h3 className="text-xs font-bold text-white leading-snug mt-1">{activeTicket.title}</h3>
                  </div>
                  <button 
                    onClick={() => deleteTicketMutation.mutate(activeTicket.id)}
                    className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-900/20 rounded-lg transition-colors cursor-pointer shrink-0"
                    title="Delete ticket record"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {/* Ticket Details Panel */}
                <div className="p-4 bg-slate-950/60 border border-slate-900 rounded-xl text-xs space-y-3.5">
                  <div className="text-slate-350 leading-relaxed font-semibold">
                    <strong className="text-white block mb-1 uppercase text-[9px] tracking-wider">Customer Issue:</strong>
                    {activeTicket.customer_question}
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-slate-500 border-t border-slate-900/60 pt-3 font-semibold">
                    <span>Opened: {formatIndianDate(activeTicket.created_at)}</span>
                    <span>Category: {activeTicket.category.toUpperCase()}</span>
                  </div>
                </div>

                {/* Triage Selects Dropdowns */}
                <div className="space-y-4 pt-2 border-t border-slate-900">
                  <h4 className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Triage Assignments</h4>
                  
                  {/* Status */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-slate-500 uppercase">Status</label>
                    <select
                      value={activeTicket.status}
                      onChange={(e) => updateTicketMutation.mutate({ id: activeTicket.id, payload: { status: e.target.value as TicketStatus } })}
                      className="w-full bg-slate-950 border border-slate-900 rounded-xl p-2 text-xs text-white focus:outline-none cursor-pointer"
                    >
                      <option value="open">Open</option>
                      <option value="in_progress">In Progress</option>
                      <option value="waiting_for_customer">Waiting for Customer</option>
                      <option value="escalated">Escalated</option>
                      <option value="resolved">Resolved</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>

                  {/* Priority */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-slate-500 uppercase">Priority</label>
                    <select
                      value={activeTicket.priority}
                      onChange={(e) => updateTicketMutation.mutate({ id: activeTicket.id, payload: { priority: e.target.value as TicketPriority } })}
                      className="w-full bg-slate-950 border border-slate-900 rounded-xl p-2 text-xs text-white focus:outline-none cursor-pointer"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                    </select>
                  </div>

                  {/* SLA resolution window */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-slate-500 uppercase">Expected SLA Window</label>
                    <select
                      value={activeTicket.expected_resolution_time || ""}
                      onChange={(e) => updateTicketMutation.mutate({ id: activeTicket.id, payload: { expected_resolution_time: e.target.value } })}
                      className="w-full bg-slate-950 border border-slate-900 rounded-xl p-2 text-xs text-white focus:outline-none cursor-pointer"
                    >
                      <option value="">Select SLA window</option>
                      <option value="Within 2 Hours">Within 2 Hours</option>
                      <option value="Within 4 Hours">Within 4 Hours</option>
                      <option value="Within 24 Hours">Within 24 Hours</option>
                      <option value="Within 3 Days">Within 3 Days</option>
                    </select>
                  </div>

                  {/* Assign Agent */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-slate-500 uppercase">Assign Agent</label>
                    <select
                      value={activeTicket.assigned_to || ""}
                      onChange={(e) => updateTicketMutation.mutate({ id: activeTicket.id, payload: { assigned_to: e.target.value } })}
                      className="w-full bg-slate-950 border border-slate-900 rounded-xl p-2 text-xs text-white focus:outline-none cursor-pointer"
                    >
                      <option value="">Unassigned</option>
                      <option value="Sneha Patel">Sneha Patel</option>
                      <option value="Rahul Verma">Rahul Verma</option>
                      <option value="Admin Agent">Admin Agent</option>
                    </select>
                  </div>
                </div>

                {/* Internal Private Notes */}
                <div className="space-y-2.5 pt-4 border-t border-slate-900">
                  <h4 className="text-[9px] font-bold text-amber-500 uppercase tracking-wider flex items-center gap-1.5">
                    <Lock className="h-3.5 w-3.5 text-amber-500" /> Private Internal Notes
                  </h4>
                  <textarea
                    rows={4}
                    value={internalNotesText}
                    onChange={(e) => setInternalNotesText(e.target.value)}
                    placeholder="Private annotations visible only to administrative agents..."
                    className="w-full bg-slate-955 border border-slate-900 rounded-xl p-3 text-xs text-slate-350 focus:outline-none resize-none"
                  />
                  <button
                    onClick={saveInternalNotes}
                    className="w-full py-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-450 border border-amber-500/20 text-xs font-bold rounded-xl transition-all cursor-pointer shadow-sm active:scale-95"
                  >
                    Save Notes
                  </button>
                </div>

                {/* Active Chat Conversation History */}
                <div className="space-y-3.5 pt-4 border-t border-slate-900">
                  <h4 className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Conversation Log</h4>
                  
                  <div className="space-y-4">
                    {isMessagesLoading ? (
                      <div className="p-4 text-center text-xs text-slate-600">Loading messages...</div>
                    ) : messages.length === 0 ? (
                      <div className="p-4 text-center text-xs text-slate-700 italic">No messages sent yet.</div>
                    ) : (
                      messages.map((msg: TicketMessage, sidx: number) => {
                        const isUser = msg.sender_role === "customer";
                        return (
                          <div key={msg.id || sidx} className={`flex gap-2.5 ${isUser ? "justify-start" : "justify-end"}`}>
                            <div className={`flex flex-col gap-1 max-w-[85%] ${isUser ? "items-start" : "items-end"}`}>
                              <span className="text-[8px] text-slate-500 font-bold px-1">{msg.sender_name}</span>
                              <div className={`p-2.5 rounded-xl text-[11px] leading-relaxed border ${
                                isUser 
                                  ? "bg-slate-900/60 text-slate-200 border-slate-900"
                                  : "bg-indigo-650 text-white border-indigo-550/20"
                              }`}>
                                {msg.content}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                    <div ref={chatEndRef} />
                  </div>
                </div>

              </div>

              {/* Chat Input form footer */}
              <footer className="p-4 border-t border-slate-900 bg-slate-955 shrink-0">
                <form onSubmit={handleSendReply} className="flex gap-2">
                  <input
                    type="text"
                    value={adminReplyText}
                    onChange={(e) => setAdminReplyText(e.target.value)}
                    placeholder="Reply to the customer..."
                    className="flex-1 bg-slate-950 border border-slate-900 focus:border-indigo-500/50 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!adminReplyText.trim() || sendReplyMutation.isPending}
                    className="bg-indigo-650 hover:bg-indigo-600 text-white h-9 w-9 rounded-xl flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-40"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              </footer>

            </div>
          ) : (
            <div className="flex-grow flex flex-col items-center justify-center p-6 text-slate-550 h-full text-center">
              <TicketIcon className="h-8 w-8 text-slate-800 animate-pulse mb-2" />
              <p className="text-xs font-semibold">Triage Workspace</p>
              <p className="text-[10px] text-slate-650 mt-1 max-w-xs leading-normal">
                Select a ticket from the left panel to review descriptions, assign agents, check SLAs, write notes, and send chat replies.
              </p>
            </div>
          )}
        </aside>

      </div>

    </div>
  );
}
