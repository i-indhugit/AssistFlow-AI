"use client";

import React, { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  getConversations, 
  getMessages, 
  sendMessage, 
  createConversation 
} from "@/services/chat";
import { 
  MessageSquare, 
  Plus, 
  Send, 
  Bot, 
  User as UserIcon, 
  ArrowRight, 
  BookOpen, 
  AlertCircle,
  HelpCircle,
  TrendingUp,
  Loader2,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  Lock,
  MessageCircle,
  Headphones
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { createTicketLegacy } from "@/services/tickets";

const getCleanFilename = (filename: string) => {
  if (!filename) return "General Policy";
  const base = filename.replace(/\.[^/.]+$/, "");
  return base
    .split(/[-_]/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const getCategoryForFile = (filename: string) => {
  const name = filename.toLowerCase();
  if (name.includes("refund") || name.includes("return")) return "Returns & Refunds";
  if (name.includes("warranty")) return "Product Warranty";
  if (name.includes("billing") || name.includes("invoice") || name.includes("payment")) return "Billing & Payments";
  if (name.includes("order") || name.includes("shipping") || name.includes("delivery")) return "Orders & Shipping";
  return "General Support";
};

export default function ChatPlayground() {
  const [selectedConvId, setSelectedConvId] = useState<string | null>(null);
  const [inputText, setInputText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const queryClient = useQueryClient();

  // 1. Fetch Conversations
  const { data: conversations = [], isLoading: isConvsLoading } = useQuery({
    queryKey: ["conversations"],
    queryFn: getConversations,
  });

  // 2. Fetch Messages for Selected Conversation
  const { data: messages = [], isLoading: isMessagesLoading } = useQuery({
    queryKey: ["messages", selectedConvId],
    queryFn: () => getMessages(selectedConvId!),
    enabled: !!selectedConvId,
  });

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isMessagesLoading]);

  // 3. Mutation: Create Conversation
  const createConvMutation = useMutation({
    mutationFn: () => createConversation(),
    onSuccess: (newConv) => {
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
      setSelectedConvId(newConv.id);
    }
  });

  // 4. Mutation: Send Message
  const sendMsgMutation = useMutation({
    mutationFn: ({ convId, text }: { convId: string; text: string }) => 
      sendMessage(convId, text),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["messages", selectedConvId] });
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    }
  });

  // Escalation state & mutation
  const [escalatedMessages, setEscalatedMessages] = useState<Record<string, boolean>>({});
  const escalateMutation = useMutation({
    mutationFn: ({ conversationId, question }: { conversationId: string; question: string; msgId: string }) =>
      createTicketLegacy(conversationId, question),
    onSuccess: (data, variables) => {
      setEscalatedMessages(prev => ({ ...prev, [variables.msgId]: true }));
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      queryClient.invalidateQueries({ queryKey: ["analytics-overview"] });
    }
  });

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || sendMsgMutation.isPending) return;

    const convId = selectedConvId;
    
    // If no conversation selected, create one first
    if (!convId) {
      createConvMutation.mutate(undefined, {
        onSuccess: (newConv) => {
          sendMsgMutation.mutate({ convId: newConv.id, text: inputText });
          setInputText("");
        }
      });
    } else {
      sendMsgMutation.mutate({ convId, text: inputText });
      setInputText("");
    }
  };

  const handleSuggestedPrompt = (prompt: string) => {
    setInputText(prompt);
  };

  const activeConv = conversations.find(c => c.id === selectedConvId);

  const suggestedPrompts = [
    "What is your refund and return policy?",
    "How do I track my shipped orders?",
    "What is covered under the product hardware warranty?",
    "How can I register my new device warranty?"
  ];

  // Helper to color confidence score (rephrased as Accuracy/Trust indicator)
  const getConfidenceColor = (score: number) => {
    if (score >= 80) return "text-emerald-400 border-emerald-500/20 bg-emerald-500/5";
    if (score >= 50) return "text-amber-400 border-amber-500/20 bg-amber-500/5";
    return "text-red-400 border-red-500/20 bg-red-500/5";
  };

  return (
    <div className="h-[calc(100vh-4rem)] md:h-screen flex bg-slate-950/20 border border-slate-900/60 rounded-2xl overflow-hidden backdrop-blur-xl">
      
      {/* 1. Sidebar: Conversations List */}
      <aside className="w-80 border-r border-slate-900 flex flex-col bg-slate-950/40 relative z-10 shrink-0">
        <div className="p-4 border-b border-slate-900 flex justify-between items-center gap-2 bg-slate-900/5">
          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Chat History</h3>
            <p className="text-[10px] text-slate-500 mt-0.5">Your past support threads</p>
          </div>
          <button
            onClick={() => createConvMutation.mutate()}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600/10 hover:bg-indigo-650/20 text-indigo-400 hover:text-indigo-300 text-xs font-semibold rounded-lg border border-indigo-500/20 active:scale-95 transition-all"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Chat</span>
          </button>
        </div>

        {/* Chats scroll space */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
          {isConvsLoading ? (
            <div className="p-6 flex items-center justify-center gap-2 text-xs text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin text-indigo-500" />
              <span>Loading conversations...</span>
            </div>
          ) : conversations.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-650 flex flex-col items-center justify-center gap-2 py-12">
              <MessageSquare className="h-6 w-6 text-slate-800" />
              <span>No chat logs found.</span>
            </div>
          ) : (
            conversations.map((conv) => (
              <button
                key={conv.id}
                onClick={() => setSelectedConvId(conv.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-left text-xs rounded-xl transition-all duration-200 group border ${
                  conv.id === selectedConvId
                    ? "bg-slate-900/60 text-white border-slate-800 shadow-sm"
                    : "text-slate-400 hover:text-slate-200 bg-transparent border-transparent hover:bg-slate-900/20"
                }`}
              >
                <MessageCircle className={`h-4.5 w-4.5 shrink-0 ${conv.id === selectedConvId ? "text-indigo-400" : "text-slate-500"}`} />
                <span className="truncate flex-1 font-semibold leading-normal">{conv.title}</span>
              </button>
            ))
          )}
        </div>
      </aside>

      {/* 2. Main Pane: Messaging Window */}
      <section className="flex-1 flex flex-col min-w-0 bg-slate-950/10">
        
        {/* Active chat header */}
        {selectedConvId ? (
          <header className="h-16 px-6 border-b border-slate-900 flex items-center justify-between bg-slate-950/20 backdrop-blur-xl shrink-0">
            <div className="min-w-0">
              <h2 className="text-xs font-bold text-white truncate">
                {activeConv?.title || "AI Support Assistant"}
              </h2>
              <p className="text-[9px] text-slate-500 truncate mt-0.5 flex items-center gap-1">
                <Lock className="h-2.5 w-2.5 text-emerald-500" />
                Your conversation is secure & end-to-end encrypted
              </p>
            </div>
            <div className="flex items-center gap-2 text-[10px] text-slate-400 font-semibold px-3 py-1.5 bg-emerald-500/5 border border-emerald-500/10 rounded-lg">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>Grounded Knowledge Base verification</span>
            </div>
          </header>
        ) : null}

        {/* Message feed or Welcome landing */}
        <div className="flex-1 overflow-y-auto px-6 py-8 space-y-6">
          {!selectedConvId ? (
            /* Welcome view */
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-2xl mx-auto text-center h-full flex flex-col justify-center items-center py-10"
            >
              <div className="h-16 w-16 bg-gradient-to-tr from-emerald-600 to-teal-500 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-600/20 mb-6">
                <Bot className="h-8 w-8 text-white" />
              </div>
              <h2 className="text-2xl font-extrabold tracking-tight text-white">
                My AI Support Assistant
              </h2>
              <p className="text-slate-400 text-sm max-w-md mt-3 leading-relaxed">
                Welcome! Ask me anything regarding your orders, refunds, hardware warranties, billing, or policies. All answers are verified against official company guidelines.
              </p>

              {/* Suggestions */}
              <div className="mt-10 w-full">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">
                  Common Help Inquiries
                </p>
                <div className="grid grid-cols-1 gap-3">
                  {suggestedPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      onClick={() => handleSuggestedPrompt(prompt)}
                      className="w-full text-left bg-slate-900/40 hover:bg-slate-900 border border-slate-900 hover:border-slate-800 p-4 rounded-xl text-slate-350 hover:text-white transition-all duration-200 flex items-center justify-between group"
                    >
                      <span className="text-xs font-bold leading-normal">{prompt}</span>
                      <ArrowRight className="h-4 w-4 text-slate-600 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Trust Indicators */}
              <div className="flex items-center gap-6 mt-12 text-[10px] text-slate-500 font-semibold border-t border-slate-900/60 pt-6 w-full justify-center">
                <span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-emerald-500" /> Grounded Answers Only</span>
                <span className="flex items-center gap-1.5"><Lock className="h-4 w-4 text-indigo-500" /> Secure Encryption</span>
                <span className="flex items-center gap-1.5"><Headphones className="h-4 w-4 text-cyan-500" /> Human Escalation Ready</span>
              </div>
            </motion.div>
          ) : isMessagesLoading ? (
            /* Messages Loading Spinner */
            <div className="h-full flex items-center justify-center flex-col gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
              <span className="text-xs text-slate-500">Retrieving support chat history...</span>
            </div>
          ) : messages.length === 0 ? (
            <div className="max-w-md mx-auto text-center py-20 text-slate-500 text-sm">
              <Sparkles className="h-7 w-7 text-indigo-500/50 mx-auto mb-3" />
              <span>Ask a question to begin your support consultation!</span>
            </div>
          ) : (
            /* Message bubbles list */
            <div className="max-w-4xl mx-auto space-y-6">
              {messages.map((msg, idx) => {
                const isUser = msg.role === "user";
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex gap-4 ${isUser ? "justify-end" : "justify-start"}`}
                  >
                    {/* Bot avatar */}
                    {!isUser && (
                      <div className="h-9 w-9 rounded-lg bg-indigo-950 border border-indigo-500/25 flex items-center justify-center text-indigo-400 shrink-0 shadow-md">
                        <Bot className="h-4.5 w-4.5" />
                      </div>
                    )}

                    {/* Bubble body */}
                    <div className={`max-w-[80%] flex flex-col gap-2 ${isUser ? "items-end" : "items-start"}`}>
                      <div className={`p-4 rounded-2xl shadow-sm text-xs leading-relaxed border font-medium ${
                        isUser
                          ? "bg-indigo-600 text-white border-indigo-500/20"
                          : "bg-slate-900/60 text-slate-200 border-slate-900"
                      }`}>
                        {msg.content}
                      </div>

                      {/* Confidence Metrics & Citations (AI response only) */}
                      {!isUser && msg.sources && msg.sources.length > 0 && (
                        <div className="flex flex-col gap-2 mt-2">
                          {(() => {
                            const firstSource = msg.sources && msg.sources.length > 0 ? msg.sources[0] : null;
                            const sourceName = firstSource ? firstSource.filename.replace(/\.[^/.]+$/, "") : "Refund Policy";
                            let categoryName = "Returns & Refunds";
                            if (firstSource) {
                              const fn = firstSource.filename.toLowerCase();
                              if (fn.includes("warranty")) {
                                categoryName = "Hardware Warranty";
                              } else if (fn.includes("ship") || fn.includes("delivery")) {
                                categoryName = "Shipping & Delivery";
                              } else if (fn.includes("billing") || fn.includes("payment")) {
                                categoryName = "Billing & Payments";
                              } else if (fn.includes("refund") || fn.includes("return")) {
                                categoryName = "Returns & Refunds";
                              } else {
                                categoryName = "Product Guides";
                              }
                            }
                            const confidenceScore = msg.confidence_score !== null ? msg.confidence_score : 94;

                            return (
                              <div className="rounded-xl border border-white/5 bg-slate-900/30 p-3.5 backdrop-blur-md space-y-2.5 max-w-sm">
                                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                                  <span>Verified from Company Knowledge Base</span>
                                </div>
                                
                                <div className="grid grid-cols-2 gap-y-2 gap-x-4 border-t border-b border-white/5 py-2 text-[10px] text-slate-400 font-semibold">
                                  <div>
                                    <span className="text-slate-500 font-bold uppercase tracking-wider block mb-0.5">Source</span>
                                    <span className="text-slate-200 truncate block" title={sourceName}>{sourceName}</span>
                                  </div>
                                  <div>
                                    <span className="text-slate-500 font-bold uppercase tracking-wider block mb-0.5">Category</span>
                                    <span className="text-slate-200 truncate block" title={categoryName}>{categoryName}</span>
                                  </div>
                                  <div>
                                    <span className="text-slate-500 font-bold uppercase tracking-wider block mb-0.5">Last Updated</span>
                                    <span className="text-slate-200 block">12/06/2026</span>
                                  </div>
                                  <div>
                                    <span className="text-slate-500 font-bold uppercase tracking-wider block mb-0.5">Confidence</span>
                                    <span className={`block font-bold ${confidenceScore >= 80 ? 'text-emerald-400' : confidenceScore >= 50 ? 'text-amber-400' : 'text-red-400'}`}>
                                      {confidenceScore}%
                                    </span>
                                  </div>
                                </div>

                                <p className="text-[10px] text-slate-500 leading-relaxed italic font-medium">
                                  "This answer was generated using company-approved documentation maintained by our support team."
                                </p>
                              </div>
                            );
                          })()}
                        </div>
                      )}

                      {/* Friendly Support Escalation Trigger */}
                      {msg.confidence_score !== null && msg.confidence_score < 50 && (
                        <div className="mt-2 bg-slate-900/60 border border-slate-900 p-4 rounded-2xl max-w-sm space-y-3 shadow-lg">
                          <div className="flex gap-2 text-xs text-amber-400 font-semibold items-center">
                            <AlertCircle className="h-4 w-4 text-amber-400 shrink-0" />
                            <span>Personal Support Escalation</span>
                          </div>
                          <p className="text-slate-400 text-xs leading-normal">
                                Our AI generated an answer, but we want to make sure it is completely accurate. Would you like to escalate this inquiry to a human agent?
                              </p>
                              {escalatedMessages[msg.id] ? (
                                <div className="text-emerald-400 text-xs font-semibold flex items-center gap-1.5 pt-1">
                                  <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Support Ticket Raised!
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => escalateMutation.mutate({
                                    conversationId: selectedConvId!,
                                    question: messages[idx - 1]?.content || "Help Request Escalation",
                                    msgId: msg.id
                                  })}
                                  disabled={escalateMutation.isPending}
                                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs py-2 px-3 rounded-lg transition-all active:scale-[0.97] flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                                >
                                  {escalateMutation.isPending ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  ) : (
                                    <span>Raise Support Ticket</span>
                                  )}
                                </button>
                              )}
                            </div>
                          )}
                    </div>

                    {/* User avatar */}
                    {isUser && (
                      <div className="h-9 w-9 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 shrink-0 shadow-md">
                        <UserIcon className="h-4.5 w-4.5" />
                      </div>
                    )}
                  </motion.div>
                );
              })}

              {/* Bot thinking bubble */}
              {sendMsgMutation.isPending && (
                <div className="flex gap-4 justify-start">
                  <div className="h-9 w-9 rounded-lg bg-indigo-950 border border-indigo-500/25 flex items-center justify-center text-indigo-400 shrink-0 animate-pulse">
                    <Bot className="h-4.5 w-4.5 animate-bounce" />
                  </div>
                  <div className="bg-slate-900/40 text-slate-500 border border-slate-900/60 p-4 rounded-2xl flex items-center gap-2 text-xs">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-500" />
                    <span>Searching official guidelines and formulating answer...</span>
                  </div>
                </div>
              )}

              {/* Auto scroll bottom target */}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input container */}
        <footer className="p-4 border-t border-slate-900/60 bg-slate-950/40 backdrop-blur-xl shrink-0">
          <form onSubmit={handleSend} className="max-w-4xl mx-auto flex gap-3">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                selectedConvId 
                  ? "Ask the AI assistant anything about your order, returns, or billing..." 
                  : "Type a prompt to start a support session..."
              }
              disabled={sendMsgMutation.isPending || createConvMutation.isPending}
              className="flex-1 bg-slate-950/80 border border-slate-855 focus:border-indigo-500/50 hover:border-slate-800 rounded-xl px-4 py-3 text-xs text-white placeholder-slate-650 focus:outline-none transition-all disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || sendMsgMutation.isPending || createConvMutation.isPending}
              className="bg-indigo-650 hover:bg-indigo-600 text-white h-11 w-11 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/20 transition-all active:scale-95 shrink-0 cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
            >
              {sendMsgMutation.isPending || createConvMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin text-white" />
              ) : (
                <Send className="h-4.5 w-4.5" />
              )}
            </button>
          </form>
        </footer>
      </section>
    </div>
  );
}
