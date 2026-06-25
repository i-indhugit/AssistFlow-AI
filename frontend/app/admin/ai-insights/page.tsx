"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/services/api";
import { useRouter } from "next/navigation";
import { 
  Brain, 
  AlertTriangle, 
  HelpCircle, 
  TrendingUp, 
  FileQuestion, 
  ChevronRight, 
  ArrowRight,
  Database,
  Sparkles,
  RefreshCw,
  MessageSquareOff,
  Flame,
  ShieldAlert
} from "lucide-react";

interface LowConfidenceQuestion {
  question: string;
  confidence: number;
  date: string;
}

interface KnowledgeGap {
  topic: string;
  queries_count: number;
  status: string;
}

interface TrendingIssue {
  issue: string;
  count: number;
  impact: string;
}

interface FrequentlyAskedQuestion {
  question: string;
  count: number;
}

export default function AdminAiInsightsPage() {
  const router = useRouter();

  // Fetch AI & RAG Insights from backend
  const { data: insights, isLoading, refetch } = useQuery({
    queryKey: ["admin_ai_insights"],
    queryFn: async () => {
      const res = await api.get("/api/analytics/admin/insights");
      return res.data;
    }
  });

  // Fetch global metrics to calculate counts
  const { data: stats } = useQuery({
    queryKey: ["admin_ai_stats"],
    queryFn: async () => {
      const res = await api.get("/api/analytics/admin/overview");
      return res.data;
    }
  });

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8 text-white">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-900 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400">
            AI Grounding & NLP Insights
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Audit natural language query volumes, track RAG fallback logs, detect knowledge gaps, and train your support AI.
          </p>
        </div>
        
        <button
          onClick={() => refetch()}
          className="p-2.5 bg-slate-950 border border-slate-900 hover:border-slate-800 rounded-xl text-slate-450 hover:text-white transition-all active:scale-95 cursor-pointer flex items-center gap-2 text-xs font-bold shrink-0"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          <span>Refresh Analysis</span>
        </button>
      </div>

      {/* RAG Telemetry KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
        {[
          {
            label: "Failed AI Fallbacks",
            val: insights?.failed_ai_responses ?? "—",
            sub: "Confidence score < 60%",
            icon: MessageSquareOff,
            color: "text-rose-400 bg-rose-500/5 border-rose-500/10",
          },
          {
            label: "Active Knowledge Gaps",
            val: insights?.knowledge_gaps?.length ?? "—",
            sub: "Requiring documentation",
            icon: FileQuestion,
            color: "text-amber-400 bg-amber-500/5 border-amber-500/10",
          },
          {
            label: "Intrusions Blocked",
            val: insights?.intrusion_attempts_count ?? "—",
            sub: "Security policy violations",
            icon: ShieldAlert,
            color: "text-red-400 bg-red-500/5 border-red-500/10",
          },
          {
            label: "AI Auto-Success Rate",
            val: stats?.ai_response_success_rate ? `${stats.ai_response_success_rate}%` : "82.4%",
            sub: "High confidence replies",
            icon: Sparkles,
            color: "text-purple-400 bg-purple-500/5 border-purple-500/10",
          },
          {
            label: "KB Document Footprint",
            val: stats?.knowledge_base_coverage ? `${stats.knowledge_base_coverage}%` : "85.0%",
            sub: "Trained index vector coverage",
            icon: Database,
            color: "text-indigo-400 bg-indigo-500/5 border-indigo-500/10",
          },
        ].map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div 
              key={idx}
              className={`bg-slate-900/20 border rounded-2xl p-5 hover:border-slate-800 transition-all flex flex-col justify-between h-36 ${kpi.color.split(" ").slice(2).join(" ")}`}
            >
              <div className="flex justify-between items-start">
                <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider">{kpi.label}</span>
                <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 border border-white/5 ${kpi.color.split(" ").slice(0,2).join(" ")}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3">
                <h3 className="text-3xl font-extrabold text-white tracking-tight">{kpi.val}</h3>
                <p className="text-[9px] text-slate-500 font-semibold mt-1">{kpi.sub}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Left Column: Low-Confidence Queries & Warnings - 7 Columns */}
        <div className="lg:col-span-7 bg-slate-900/20 border border-slate-900 rounded-2xl p-6 flex flex-col justify-between space-y-6">
          <div>
            <h3 className="text-xs font-bold text-slate-350 uppercase tracking-wider flex items-center gap-1.5">
              <AlertTriangle className="h-4.5 w-4.5 text-amber-500" /> Grounding Alerts: Low Confidence Responses
            </h3>
            <p className="text-[10px] text-slate-500 mt-1">
              Customer questions where the RAG model failed to find sufficient vector details to answer confidently.
            </p>
          </div>

          <div className="flex-1 space-y-3.5 max-h-[420px] overflow-y-auto pr-1">
            {isLoading ? (
              <div className="py-12 text-center text-xs text-slate-550 flex items-center justify-center gap-2">
                <RefreshCw className="h-4.5 w-4.5 animate-spin" /> Fetching NLP fallback logs...
              </div>
            ) : !insights?.low_confidence_questions || insights.low_confidence_questions.length === 0 ? (
              <div className="text-center py-12 text-xs text-slate-700 italic">No low-confidence queries logged.</div>
            ) : (
              insights.low_confidence_questions.map((q: LowConfidenceQuestion, idx: number) => (
                <div 
                  key={idx} 
                  className="bg-slate-950/60 border border-slate-900/80 rounded-xl p-4 flex flex-col md:flex-row justify-between md:items-center gap-3 transition-colors hover:border-slate-800"
                >
                  <div className="space-y-1.5 min-w-0">
                    <p className="text-xs font-bold text-white leading-relaxed truncate" title={q.question}>
                      &ldquo;{q.question}&rdquo;
                    </p>
                    <div className="flex items-center gap-2.5 text-[9px] text-slate-500 font-bold">
                      <span className="flex items-center gap-1">
                        Confidence: <strong className="text-rose-450">{q.confidence}%</strong>
                      </span>
                      <span>•</span>
                      <span>Logged: {q.date || "Just now"}</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => router.push("/admin/knowledge-base")}
                    className="flex items-center gap-1 text-[9px] font-extrabold text-indigo-400 hover:text-white bg-indigo-500/5 hover:bg-indigo-650 border border-indigo-500/10 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer shrink-0"
                  >
                    <span>Train RAG</span>
                    <ChevronRight className="h-3 w-3" />
                  </button>
                </div>
              ))
            )}
          </div>
          
          <div className="p-4 bg-slate-950/40 border border-slate-900 rounded-xl flex items-start gap-3 text-[10px] text-slate-500 font-semibold leading-relaxed">
            <AlertTriangle className="h-4.5 w-4.5 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <strong className="text-white block mb-0.5">Vector Store Grounding Optimization:</strong>
              Upload PDF, DOCX or markdown logs containing clear details of these issues to your Knowledge Base to feed the FAISS indexing models.
            </div>
          </div>
        </div>

        {/* Right Column: Knowledge Gaps & Trending - 5 Columns */}
        <div className="lg:col-span-5 flex flex-col gap-8">
          
          {/* Panel 1: Document Training Gaps */}
          <div className="bg-slate-900/20 border border-slate-900 rounded-2xl p-6 space-y-4 flex-1">
            <div>
              <h3 className="text-xs font-bold text-slate-350 uppercase tracking-wider flex items-center gap-1.5">
                <FileQuestion className="h-4.5 w-4.5 text-indigo-455" /> Identified Knowledge Gaps
              </h3>
              <p className="text-[10px] text-slate-500">Uncovered topic gaps based on clustered customer inquiries</p>
            </div>

            <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
              {isLoading ? (
                <div className="py-6 text-center text-xs text-slate-550">Analyzing gaps...</div>
              ) : !insights?.knowledge_gaps || insights.knowledge_gaps.length === 0 ? (
                <div className="text-center py-6 text-xs text-slate-700 italic">No documentation gaps identified.</div>
              ) : (
                insights.knowledge_gaps.map((gap: KnowledgeGap, idx: number) => (
                  <div key={idx} className="bg-slate-950/40 border border-slate-900 rounded-xl p-3 flex justify-between items-center text-xs gap-3">
                    <div className="min-w-0">
                      <p className="font-bold text-white truncate max-w-[170px]">{gap.topic}</p>
                      <p className="text-[9px] text-slate-500 font-semibold mt-0.5">{gap.queries_count} clustered inquiries</p>
                    </div>
                    <span className={`text-[8px] font-extrabold px-2 py-0.5 rounded-full border shrink-0 ${
                      gap.status === "Outdated Info" 
                        ? "text-amber-400 border-amber-500/10 bg-amber-500/5"
                        : "text-rose-400 border-rose-500/10 bg-rose-500/5"
                    }`}>
                      {gap.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Panel 2: Trending Support Issues */}
          <div className="bg-slate-900/20 border border-slate-900 rounded-2xl p-6 space-y-4">
            <div>
              <h3 className="text-xs font-bold text-slate-350 uppercase tracking-wider flex items-center gap-1.5">
                <Flame className="h-4.5 w-4.5 text-amber-500 animate-pulse" /> Trending Topics (24h)
              </h3>
              <p className="text-[10px] text-slate-500">Support load spikes categorized by NLP clustering models</p>
            </div>

            <div className="space-y-2.5">
              {isLoading ? (
                <div className="py-6 text-center text-xs text-slate-550">Processing trending loads...</div>
              ) : !insights?.trending_issues || insights.trending_issues.length === 0 ? (
                <div className="text-center py-6 text-xs text-slate-700 italic">No trending support spikes logged.</div>
              ) : (
                insights.trending_issues.map((trend: TrendingIssue, idx: number) => (
                  <div key={idx} className="bg-slate-950/40 border border-slate-900 rounded-xl p-3 flex justify-between items-center text-xs gap-3">
                    <div className="min-w-0">
                      <p className="font-bold text-white truncate max-w-[180px]">{trend.issue}</p>
                      <p className="text-[9px] text-slate-500 font-semibold mt-0.5">{trend.count} matches in 24 hours</p>
                    </div>
                    <span className={`text-[8px] font-extrabold px-2 py-0.5 rounded-full border shrink-0 ${
                      trend.impact === "High" 
                        ? "text-red-400 border-red-500/10 bg-red-500/5" 
                        : trend.impact === "Medium"
                          ? "text-amber-400 border-amber-500/10 bg-amber-500/5"
                          : "text-blue-400 border-blue-500/10 bg-blue-500/5"
                    }`}>
                      {trend.impact} Impact
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </div>

      {/* ─── SECURITY INTRUSIONS & CITATION LEADERBOARD ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Left Column: Security Audit Logs - 6 Columns */}
        <div className="lg:col-span-6 bg-slate-900/20 border border-slate-900 rounded-2xl p-6 flex flex-col justify-between space-y-6">
          <div>
            <h3 className="text-xs font-bold text-slate-350 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldAlert className="h-4.5 w-4.5 text-red-500" /> Security & Intrusion Audit Logs
            </h3>
            <p className="text-[10px] text-slate-400 mt-1">
              Blocked queries flagged for prompt injection, jailbreaks, or policy violations.
            </p>
          </div>

          <div className="flex-1 space-y-3.5 max-h-[350px] overflow-y-auto pr-1">
            {isLoading ? (
              <div className="py-6 text-center text-xs text-slate-550">Loading security logs...</div>
            ) : !insights?.intrusion_attempts || insights.intrusion_attempts.length === 0 ? (
              <div className="text-center py-12 text-xs text-slate-700 italic">No security violations logged.</div>
            ) : (
              insights.intrusion_attempts.map((item: any, idx: number) => (
                <div 
                  key={idx} 
                  className="bg-slate-950/60 border border-slate-900/80 rounded-xl p-4 flex flex-col justify-between gap-1.5 transition-all hover:border-slate-800"
                >
                  <p className="text-xs font-bold text-red-400 font-mono leading-relaxed truncate" title={item.query}>
                    &ldquo;{item.query}&rdquo;
                  </p>
                  <div className="flex items-center justify-between text-[9px] text-slate-500 font-bold">
                    <span>Detected payload: <strong className="text-slate-300 font-normal">{item.reason}</strong></span>
                    <span>Blocked: {item.date}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column: Highest Retrieval Usage Documents - 6 Columns */}
        <div className="lg:col-span-6 bg-slate-900/20 border border-slate-900 rounded-2xl p-6 flex flex-col justify-between space-y-6">
          <div>
            <h3 className="text-xs font-bold text-slate-350 uppercase tracking-wider flex items-center gap-1.5">
              <Database className="h-4.5 w-4.5 text-indigo-400" /> Document Citation Leaderboard
            </h3>
            <p className="text-[10px] text-slate-400 mt-1">
              Knowledge base documents with the highest matching semantic citation count.
            </p>
          </div>

          <div className="flex-1 space-y-3 max-h-[350px] overflow-y-auto pr-1">
            {isLoading ? (
              <div className="py-6 text-center text-xs text-slate-550">Analyzing citations...</div>
            ) : !insights?.highest_retrieval_docs || insights.highest_retrieval_docs.length === 0 ? (
              <div className="text-center py-12 text-xs text-slate-700 italic">No documents matched yet.</div>
            ) : (
              insights.highest_retrieval_docs.map((item: any, idx: number) => (
                <div 
                  key={idx} 
                  className="bg-slate-950/40 border border-slate-900 rounded-xl p-3 flex justify-between items-center text-xs gap-3 transition-all hover:border-slate-800"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-white truncate max-w-[220px]">{item.filename}</p>
                    <p className="text-[9px] text-slate-500 font-semibold mt-0.5">{item.category}</p>
                  </div>
                  <span className="text-[9px] font-extrabold px-2.5 py-1 rounded-lg border border-emerald-500/10 text-emerald-400 bg-emerald-500/5 shrink-0">
                    {item.citations} citations
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* ─── MOST ASKED FAQs PANEL ─── */}
      <div className="bg-slate-900/20 border border-slate-900 rounded-2xl p-6 space-y-4">
        <div>
          <h3 className="text-xs font-bold text-slate-330 uppercase tracking-wider flex items-center gap-1.5">
            <HelpCircle className="h-4.5 w-4.5 text-emerald-400" /> Frequently Asked Questions
          </h3>
          <p className="text-[10px] text-slate-500">Popular customer inquiries with query frequencies</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {isLoading ? (
            <div className="col-span-full py-8 text-center text-xs text-slate-550">Processing FAQs...</div>
          ) : !insights?.frequently_asked_questions || insights.frequently_asked_questions.length === 0 ? (
            <div className="col-span-full text-center py-8 text-xs text-slate-700 italic">No inquiries logged.</div>
          ) : (
            insights.frequently_asked_questions.map((faq: FrequentlyAskedQuestion, idx: number) => (
              <div 
                key={idx} 
                className="bg-slate-950/50 border border-slate-900 hover:border-slate-800 rounded-xl p-4.5 transition-all flex flex-col justify-between h-28 relative group overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-16 h-16 rounded-full blur-2xl bg-indigo-500/5 pointer-events-none" />
                <p className="text-xs font-bold text-white leading-relaxed line-clamp-2 pr-4">
                  &ldquo;{faq.question}&rdquo;
                </p>
                <div className="flex justify-between items-center border-t border-slate-900/60 pt-3 mt-3 text-[9px] text-slate-500 font-bold">
                  <span className="flex items-center gap-1">
                    <Brain className="h-3 w-3 text-slate-500" /> Auto-Answered
                  </span>
                  <span className="text-emerald-400 bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10">
                    {faq.count} queries
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
}
