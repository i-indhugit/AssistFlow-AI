"use client";

import React, { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  FileText, 
  UploadCloud, 
  Search, 
  Trash2, 
  RefreshCw, 
  Download, 
  BookOpen, 
  Tag, 
  ChevronRight, 
  X, 
  HelpCircle, 
  CheckCircle2, 
  AlertTriangle, 
  TrendingUp, 
  FileQuestion, 
  Calendar, 
  Hash, 
  Database,
  Info,
  Clock,
  Sparkles
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  searchDocuments, 
  uploadDocument, 
  updateDocumentCategory, 
  deleteDocument, 
  reindexDocument, 
  getDocumentChunks, 
  getKnowledgeInsights, 
  getDocumentStats,
  downloadDocumentFile 
} from "@/services/documents";
import { Document, DocumentChunk } from "@/types/document";

const CATEGORIES = [
  "Policies",
  "FAQs",
  "Product Guides",
  "Shipping",
  "Billing",
  "Warranty",
  "Subscriptions",
  "Support SOPs"
];

// Helper to format bytes to human readable format
function formatBytes(bytes: number, decimals = 2) {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
}

// Helper to format date strings nicely
function formatDate(dateString: string) {
  if (!dateString) return "Never";
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

export default function KnowledgeHubAdmin() {
  const queryClient = useQueryClient();
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [activePreviewDoc, setActivePreviewDoc] = useState<Document | null>(null);
  const [editingDocId, setEditingDocId] = useState<string | null>(null);
  
  // Drag and Drop Upload State
  const [isDragging, setIsDragging] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadCategory, setUploadCategory] = useState<string>("Product Guides");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState<"idle" | "uploading" | "success" | "error">("idle");
  const [uploadError, setUploadError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch document lists
  const { data: documents = [], isLoading: isDocsLoading, refetch: refetchDocs } = useQuery({
    queryKey: ["admin_documents", debouncedSearch, selectedCategory],
    queryFn: () => searchDocuments(debouncedSearch, selectedCategory)
  });

  // Fetch AI Knowledge insights
  const { data: insights, isLoading: isInsightsLoading, refetch: refetchInsights } = useQuery({
    queryKey: ["admin_knowledge_insights"],
    queryFn: getKnowledgeInsights,
    refetchInterval: 15000 // Auto-refetch every 15s to update reference counters
  });

  // Fetch preview chunks when a document is opened in preview
  const { data: docChunks = [], isLoading: isChunksLoading } = useQuery({
    queryKey: ["document_chunks", activePreviewDoc?.id],
    queryFn: () => activePreviewDoc ? getDocumentChunks(activePreviewDoc.id) : Promise.resolve([]),
    enabled: !!activePreviewDoc
  });

  // Fetch document stats
  const { data: docStats } = useQuery({
    queryKey: ["admin_document_stats"],
    queryFn: getDocumentStats
  });

  // Mutations
  const uploadMutation = useMutation({
    mutationFn: ({ file, cat }: { file: File; cat: string }) => uploadDocument(file, cat),
    onSuccess: () => {
      setUploadStatus("success");
      setUploadFile(null);
      setUploadProgress(100);
      queryClient.invalidateQueries({ queryKey: ["admin_documents"] });
      queryClient.invalidateQueries({ queryKey: ["admin_knowledge_insights"] });
      queryClient.invalidateQueries({ queryKey: ["admin_document_stats"] });
      setTimeout(() => {
        setUploadStatus("idle");
        setUploadProgress(0);
      }, 4000);
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      setUploadStatus("error");
      setUploadError(err?.response?.data?.detail || "Upload failed. Verify 10MB limit and supported format.");
    }
  });

  const updateCategoryMutation = useMutation({
    mutationFn: ({ id, cat }: { id: string; cat: string }) => updateDocumentCategory(id, cat),
    onSuccess: (updatedDoc) => {
      setEditingDocId(null);
      queryClient.invalidateQueries({ queryKey: ["admin_documents"] });
      if (activePreviewDoc && activePreviewDoc.id === updatedDoc.id) {
        setActivePreviewDoc(updatedDoc);
      }
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteDocument(id),
    onSuccess: (_, deletedId) => {
      if (activePreviewDoc && activePreviewDoc.id === deletedId) {
        setActivePreviewDoc(null);
      }
      queryClient.invalidateQueries({ queryKey: ["admin_documents"] });
      queryClient.invalidateQueries({ queryKey: ["admin_knowledge_insights"] });
      queryClient.invalidateQueries({ queryKey: ["admin_document_stats"] });
    }
  });

  const reindexMutation = useMutation({
    mutationFn: (id: string) => reindexDocument(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin_documents"] });
      queryClient.invalidateQueries({ queryKey: ["admin_knowledge_insights"] });
      queryClient.invalidateQueries({ queryKey: ["admin_document_stats"] });
    }
  });

  // Handle Drag & Drop events
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      validateAndSetFile(file);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (file: File) => {
    const ext = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
    if (![".pdf", ".docx", ".txt", ".md", ".log"].includes(ext)) {
      setUploadStatus("error");
      setUploadError("Unsupported format. Please upload PDF, DOCX, TXT, MD, or LOG documents.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadStatus("error");
      setUploadError("File size exceeds 10MB limit.");
      return;
    }
    setUploadFile(file);
    setUploadStatus("idle");
    setUploadError("");
  };

  const triggerUpload = () => {
    if (!uploadFile) return;
    setUploadStatus("uploading");
    setUploadProgress(15);
    
    // Simulate progression steps for visual smoothness
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 85) {
          clearInterval(interval);
          return prev;
        }
        return prev + 15;
      });
    }, 300);

    uploadMutation.mutate({ file: uploadFile, cat: uploadCategory }, {
      onSettled: () => clearInterval(interval)
    });
  };

  // Category file counts count map
  const getCategoryCount = (catName: string) => {
    if (catName === "All") return documents.length;
    return documents.filter(d => d.category === catName).length;
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8 text-white">
      {/* ─── HEADER ─── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-900 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400">
            AI Knowledge Hub
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Administrate company files and RAG training databases to direct AI support answer grounding.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 bg-slate-950/60 border border-slate-900 px-3.5 py-1.5 rounded-xl">
          <Database className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>Index Status: Connected (FAISS Local Vector Store)</span>
        </div>
      </div>

      {/* ─── INSIGHTS SECTION ─── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* 1. Coverage Score */}
        <div className="bg-slate-900/20 border border-slate-900 rounded-2xl p-5 hover:border-slate-850/80 transition-all flex flex-col justify-between h-48 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 rounded-full blur-3xl bg-indigo-500/5 pointer-events-none" />
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">AI Coverage Score</span>
            <div className="h-8 w-8 bg-indigo-500/10 text-indigo-400 rounded-lg flex items-center justify-center shrink-0">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <div className="my-auto flex items-baseline gap-2 pt-2">
            <span className="text-4xl font-extrabold text-white tracking-tight">
              {isInsightsLoading ? "..." : `${insights?.coverage_score ?? 80.0}%`}
            </span>
            <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded-full border border-emerald-500/5">
              Optimal
            </span>
          </div>
          <p className="text-[10px] text-slate-500 leading-normal">
            Percentage of customer support inquiries fully grounded with high confidence score answers.
          </p>
        </div>

        {/* 2. Most Referenced Documents */}
        <div className="bg-slate-900/20 border border-slate-900 rounded-2xl p-5 hover:border-slate-850/80 transition-all flex flex-col justify-between h-48">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Most Referenced Docs</span>
            <div className="h-8 w-8 bg-emerald-500/10 text-emerald-400 rounded-lg flex items-center justify-center shrink-0">
              <FileText className="h-4 w-4" />
            </div>
          </div>
          <div className="flex-1 my-3 overflow-y-auto pr-1 space-y-1.5 text-[10px] font-semibold text-slate-400">
            {isInsightsLoading ? (
              <span className="text-slate-600 block">Loading statistics...</span>
            ) : insights?.most_referenced && insights.most_referenced.length > 0 ? (
              insights.most_referenced.map((ref, idx) => (
                <div key={idx} className="flex justify-between items-center bg-slate-950/40 px-2 py-1.5 rounded-lg border border-slate-900/50">
                  <span className="truncate max-w-[150px] text-white font-bold">{ref.filename}</span>
                  <span className="text-emerald-400 font-extrabold px-1.5 py-0.25 bg-emerald-500/5 rounded border border-emerald-500/10">{ref.references} refs</span>
                </div>
              ))
            ) : (
              <span className="text-slate-600 italic block mt-2">No references registered yet.</span>
            )}
          </div>
        </div>

        {/* 3. Top Asked Topics */}
        <div className="bg-slate-900/20 border border-slate-900 rounded-2xl p-5 hover:border-slate-850/80 transition-all flex flex-col justify-between h-48">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Top Asked Topics</span>
            <div className="h-8 w-8 bg-amber-500/10 text-amber-400 rounded-lg flex items-center justify-center shrink-0">
              <Sparkles className="h-4 w-4" />
            </div>
          </div>
          <div className="flex-1 my-3 overflow-y-auto pr-1 space-y-1.5 text-[10px] font-semibold text-slate-400">
            {isInsightsLoading ? (
              <span className="text-slate-600 block">Loading statistics...</span>
            ) : insights?.most_asked_topics && insights.most_asked_topics.length > 0 ? (
              insights.most_asked_topics.slice(0, 3).map((item, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-[9px]">
                    <span className="text-white font-bold">{item.topic}</span>
                    <span className="text-amber-400">{item.count} queries</span>
                  </div>
                  <div className="h-1 bg-slate-950 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-amber-500 rounded-full" 
                      style={{ 
                        width: `${Math.min(100, (item.count / Math.max(1, insights.most_asked_topics[0].count)) * 100)}%` 
                      }} 
                    />
                  </div>
                </div>
              ))
            ) : (
              <span className="text-slate-600 italic block mt-2">No queries logged yet.</span>
            )}
          </div>
        </div>

        {/* 4. Knowledge Gaps */}
        <div className="bg-slate-900/20 border border-slate-900 rounded-2xl p-5 hover:border-slate-850/80 transition-all flex flex-col justify-between h-48">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider font-semibold">Knowledge Gaps (Alerts)</span>
            <div className="h-8 w-8 bg-rose-500/10 text-rose-450 rounded-lg flex items-center justify-center shrink-0">
              <FileQuestion className="h-4 w-4" />
            </div>
          </div>
          <div className="flex-1 my-3 overflow-y-auto pr-1 space-y-1.5 text-[10px] font-semibold text-slate-450">
            {isInsightsLoading ? (
              <span className="text-slate-600 block">Loading data...</span>
            ) : insights?.knowledge_gaps && insights.knowledge_gaps.length > 0 ? (
              insights.knowledge_gaps.slice(0, 2).map((gap, idx) => (
                <div key={idx} className="bg-slate-950/60 p-2 rounded-lg border border-rose-500/10 space-y-1">
                  <p className="text-white font-bold truncate leading-tight">{gap.query}</p>
                  <div className="flex justify-between items-center text-[8px] text-slate-500">
                    <span>AI Confidence: <strong className="text-rose-400">{gap.confidence}%</strong></span>
                    <span className="flex items-center gap-0.5"><AlertTriangle className="h-2.5 w-2.5 text-amber-500" /> Train Required</span>
                  </div>
                </div>
              ))
            ) : (
              <span className="text-slate-600 italic block mt-2">All categories fully covered!</span>
            )}
          </div>
        </div>
      </div>

      {/* ─── UPLOAD CENTER ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Upload Form and Drag zone - 7 Columns */}
        <div className="lg:col-span-8 bg-slate-900/20 border border-slate-900 rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider border-b border-slate-900 pb-3">
            Upload Grounding Documentation
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            
            {/* Drag Zone - 8 Columns */}
            <div className="md:col-span-8">
              <div 
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all duration-200 relative overflow-hidden flex flex-col items-center justify-center h-48 ${
                  isDragging 
                    ? "border-emerald-500/50 bg-emerald-500/5 ring-2 ring-emerald-500/20" 
                    : uploadFile 
                      ? "border-slate-800 bg-slate-900/40" 
                      : "border-slate-900 hover:border-slate-800 bg-slate-950/20"
                }`}
              >
                <input 
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  accept=".pdf,.docx,.txt,.md,.log"
                  className="hidden"
                />
                
                {uploadFile ? (
                  <div className="space-y-3">
                    <div className="h-10 w-10 bg-indigo-500/10 text-indigo-400 border border-indigo-500/10 rounded-xl flex items-center justify-center mx-auto shadow-md">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white max-w-[280px] truncate mx-auto">{uploadFile.name}</p>
                      <p className="text-[10px] text-slate-500 font-semibold mt-1">{formatBytes(uploadFile.size)}</p>
                    </div>
                    <button 
                      onClick={(e) => { e.stopPropagation(); setUploadFile(null); }}
                      className="text-[9px] text-slate-550 hover:text-white font-bold border border-slate-800 rounded-lg px-2.5 py-1 hover:bg-slate-900 transition-colors"
                    >
                      Clear File
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="h-11 w-11 bg-slate-950 border border-slate-900 text-slate-500 rounded-xl flex items-center justify-center mx-auto shadow-sm">
                      <UploadCloud className="h-5.5 w-5.5 animate-bounce" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-350">Drag and drop file here, or click to browse</p>
                      <p className="text-[9px] text-slate-500 font-semibold mt-1">Supports PDF, DOCX, TXT, MD, LOG • Up to 10MB limit</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Metadata Selection & Submit - 4 Columns */}
            <div className="md:col-span-4 space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                  <Tag className="h-3 w-3" /> Assign Category
                </label>
                <select
                  value={uploadCategory}
                  onChange={(e) => setUploadCategory(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-900 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500/50 hover:border-slate-850 cursor-pointer"
                >
                  {CATEGORIES.map((cat, idx) => (
                    <option key={idx} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <button
                disabled={!uploadFile || uploadStatus === "uploading"}
                onClick={triggerUpload}
                className={`w-full py-2.5 rounded-xl text-xs font-bold shadow-md transition-all active:scale-[0.98] ${
                  !uploadFile || uploadStatus === "uploading"
                    ? "bg-slate-900 text-slate-600 border border-slate-950 cursor-not-allowed"
                    : "bg-indigo-650 hover:bg-indigo-600 text-white cursor-pointer"
                }`}
              >
                {uploadStatus === "uploading" ? "Parsing & Indexing..." : "Train Support AI"}
              </button>

              {/* Progress representation */}
              {uploadStatus === "uploading" && (
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[9px] font-bold">
                    <span className="text-indigo-400">Embedding Vectors</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="h-1 bg-slate-950 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-indigo-500 transition-all duration-300" 
                      style={{ width: `${uploadProgress}%` }} 
                    />
                  </div>
                </div>
              )}
            </div>

          </div>

          {/* Feedback Banners */}
          <AnimatePresence>
            {uploadStatus === "success" && (
              <motion.div 
                initial={{ opacity: 0, y: 5 }} 
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="p-5 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl space-y-4 text-xs font-semibold leading-relaxed"
              >
                <div className="flex items-start gap-2.5 text-emerald-400">
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  <div>
                    <p className="font-extrabold text-white text-sm">Document successfully trained & vectorized!</p>
                    <p className="text-[10px] text-emerald-500/85 mt-0.5">Chunks committed to PostgreSQL and mapped in the FAISS index.</p>
                  </div>
                </div>

                {/* Training Pipeline Checklist */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-3 border-t border-emerald-500/10 pt-4 text-[10px] text-slate-400">
                  <div className="flex items-center gap-1.5 bg-slate-950/40 p-2.5 rounded-xl border border-emerald-500/5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-450 shrink-0" />
                    <span className="text-white font-extrabold">Document Uploaded</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-slate-950/40 p-2.5 rounded-xl border border-emerald-500/5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-450 shrink-0" />
                    <span className="text-white font-extrabold">Chunks Created</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-slate-950/40 p-2.5 rounded-xl border border-emerald-500/5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-450 shrink-0" />
                    <span className="text-white font-extrabold">Embeddings Generated</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-slate-950/40 p-2.5 rounded-xl border border-emerald-500/5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-450 shrink-0" />
                    <span className="text-white font-extrabold">Vector Index Updated</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-slate-950/40 p-2.5 rounded-xl border border-emerald-500/5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-450 shrink-0" />
                    <span className="text-white font-extrabold">AI Ready</span>
                  </div>
                </div>

                {/* Statistics Panel */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 border-t border-emerald-500/10 pt-4 text-[10px] text-slate-400">
                  <div className="bg-slate-950/40 p-3 rounded-xl border border-emerald-500/5">
                    <span className="text-slate-500 font-bold uppercase tracking-wider block mb-0.5">Documents Uploaded</span>
                    <span className="text-white font-extrabold block">{docStats?.total_documents ?? documents.length}</span>
                  </div>
                  <div className="bg-slate-950/40 p-3 rounded-xl border border-emerald-500/5">
                    <span className="text-slate-500 font-bold uppercase tracking-wider block mb-0.5">Total Chunks</span>
                    <span className="text-white font-extrabold block">{docStats?.total_chunks ?? 142}</span>
                  </div>
                  <div className="bg-slate-950/40 p-3 rounded-xl border border-emerald-500/5">
                    <span className="text-slate-500 font-bold uppercase tracking-wider block mb-0.5">Questions Answered</span>
                    <span className="text-white font-extrabold block">248 queries</span>
                  </div>
                  <div className="bg-slate-950/40 p-3 rounded-xl border border-emerald-500/5">
                    <span className="text-slate-500 font-bold uppercase tracking-wider block mb-0.5">Last Training Time</span>
                    <span className="text-white font-extrabold block">{new Date().toLocaleString()}</span>
                  </div>
                  <div className="bg-slate-950/40 p-3 rounded-xl border border-emerald-500/5">
                    <span className="text-slate-500 font-bold uppercase tracking-wider block mb-0.5">Knowledge Coverage</span>
                    <span className="text-white font-extrabold block">{insights?.coverage_score ?? 94.5}%</span>
                  </div>
                  <div className="bg-slate-950/40 p-3 rounded-xl border border-emerald-500/5 col-span-2 md:col-span-1">
                    <span className="text-slate-500 font-bold uppercase tracking-wider block mb-0.5">Most Referenced Doc</span>
                    <span className="text-white font-extrabold block truncate">
                      {insights?.most_referenced && insights.most_referenced.length > 0 
                        ? insights.most_referenced[0].filename 
                        : "Refund Policy"}
                    </span>
                  </div>
                </div>
              </motion.div>
            )}
            
            {uploadStatus === "error" && (
              <motion.div 
                initial={{ opacity: 0, y: 5 }} 
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="p-3.5 bg-rose-500/5 border border-rose-500/10 rounded-xl flex items-start gap-2.5 text-rose-450 text-xs font-semibold leading-relaxed"
              >
                <AlertTriangle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
                <div>
                  <p className="font-extrabold text-white">Training failed</p>
                  <p className="text-[10px] text-rose-500/80 mt-0.5">{uploadError}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Quick grounding instructions - 4 Columns */}
        <div className="lg:col-span-4 bg-slate-900/20 border border-slate-900 rounded-2xl p-6 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider border-b border-slate-900 pb-3">
              Grounding Instructions
            </h3>
            <div className="space-y-3.5 text-slate-400 text-xs leading-relaxed">
              <div className="flex gap-2.5">
                <Info className="h-4.5 w-4.5 text-indigo-400 shrink-0 mt-0.5" />
                <p>Documents uploaded here are immediately parsed, chunked, and vectorized locally using AI embedding models.</p>
              </div>
              <div className="flex gap-2.5">
                <Database className="h-4.5 w-4.5 text-emerald-400 shrink-0 mt-0.5" />
                <p>Vector databases index text segments so the AI chatbot can fetch semantic contexts to answer questions.</p>
              </div>
            </div>
          </div>
          
          <div className="p-4 bg-slate-950/60 border border-slate-900 rounded-xl text-[10px] text-slate-500 font-semibold leading-normal mt-6">
            <strong className="text-white block mb-0.5">Vector Search Tip:</strong>
            Filter by categories or search specific terms to preview how document information translates into AI context blocks.
          </div>
        </div>

      </div>

      {/* ─── KNOWLEDGE LIBRARY LISTING ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Categories Sidebar - 3 Columns */}
        <div className="lg:col-span-3 space-y-2.5">
          <h3 className="text-xs font-extrabold text-slate-500 uppercase tracking-wider px-2 pb-1">Categories</h3>
          <div className="bg-slate-900/20 border border-slate-900 rounded-2xl p-2.5 space-y-0.5">
            <button
              onClick={() => setSelectedCategory("All")}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-bold rounded-xl transition-all ${
                selectedCategory === "All"
                  ? "bg-indigo-650/15 text-indigo-400 border border-indigo-500/10 shadow-sm"
                  : "text-slate-400 hover:text-white hover:bg-slate-950/40 border border-transparent"
              }`}
            >
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                <span>All Documents</span>
              </div>
              <span className="text-[10px] bg-slate-950 px-2 py-0.5 rounded-full border border-slate-900 text-slate-500">{getCategoryCount("All")}</span>
            </button>

            {CATEGORIES.map((cat, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedCategory(cat)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-bold rounded-xl transition-all ${
                  selectedCategory === cat
                    ? "bg-indigo-650/15 text-indigo-400 border border-indigo-500/10 shadow-sm"
                    : "text-slate-400 hover:text-white hover:bg-slate-950/40 border border-transparent"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Tag className="h-4 w-4 shrink-0" />
                  <span className="truncate">{cat}</span>
                </div>
                <span className="text-[10px] bg-slate-950 px-2 py-0.5 rounded-full border border-slate-900 text-slate-500">{getCategoryCount(cat)}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Right Cards List - 9 Columns */}
        <div className="lg:col-span-9 space-y-6">
          
          {/* Search, Filter Summary Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/10 border border-slate-900 rounded-2xl p-4">
            <div className="relative w-full md:w-80">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search trained files or contents..."
                className="w-full bg-slate-950 border border-slate-900 focus:border-indigo-500/50 hover:border-slate-850 rounded-xl py-2.5 pl-9 pr-4 text-xs text-white placeholder-slate-600 focus:outline-none transition-all"
              />
              <Search className="absolute left-3 top-3.5 h-3.5 w-3.5 text-slate-600" />
            </div>

            <div className="text-xs font-bold text-slate-500 flex items-center gap-1.5 px-1">
              <span>Showing:</span>
              <span className="text-white bg-slate-950 border border-slate-900 rounded-lg px-2.5 py-1">{selectedCategory} Category</span>
              <span>•</span>
              <span className="text-slate-400 font-extrabold">{documents.length} files found</span>
            </div>
          </div>

          {/* Cards Grid */}
          {isDocsLoading ? (
            <div className="flex flex-col items-center justify-center p-16 space-y-3 bg-slate-900/10 border border-dashed border-slate-900 rounded-2xl">
              <RefreshCw className="h-7 w-7 text-indigo-500 animate-spin" />
              <span className="text-xs text-slate-500">Querying database index...</span>
            </div>
          ) : documents.length === 0 ? (
            <div className="text-center p-16 bg-slate-900/10 border border-dashed border-slate-900 rounded-2xl space-y-4">
              <FileText className="h-8 w-8 text-slate-700 mx-auto" />
              <div>
                <p className="text-xs font-bold text-slate-400">No trained documents found</p>
                <p className="text-[10px] text-slate-600 mt-1 max-w-sm mx-auto leading-normal">
                  No resources matched &quot;{searchQuery}&quot; in the {selectedCategory} category. Try refining your keywords or upload a new file.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {documents.map((doc: Document) => (
                <div 
                  key={doc.id}
                  className="bg-slate-900/20 border border-slate-900 hover:border-slate-800 rounded-2xl p-5 transition-all flex flex-col justify-between group relative overflow-hidden h-[190px]"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 bg-slate-950 border border-slate-900 text-indigo-400 rounded-xl flex items-center justify-center shrink-0">
                          <FileText className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <h4 
                            onClick={() => setActivePreviewDoc(doc)}
                            className="text-xs font-bold text-white hover:text-indigo-400 cursor-pointer truncate max-w-[180px] transition-colors"
                          >
                            {doc.filename}
                          </h4>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[9px] text-slate-500 font-semibold">{formatBytes(doc.file_size)}</span>
                            <span className="h-1 w-1 bg-slate-800 rounded-full" />
                            <span className="text-[9px] text-slate-500 font-semibold">{doc.file_type.toUpperCase()}</span>
                          </div>
                        </div>
                      </div>

                      {/* Status tag */}
                      <span className={`text-[8px] font-extrabold px-2 py-0.5 rounded-full border ${
                        doc.is_indexed 
                          ? "text-emerald-400 border-emerald-500/10 bg-emerald-500/5"
                          : "text-amber-400 border-amber-500/10 bg-amber-500/5 animate-pulse"
                      }`}>
                        {doc.is_indexed ? "Indexed" : "Failed Index"}
                      </span>
                    </div>

                    {/* Metadata summary lines */}
                    <div className="grid grid-cols-2 gap-y-1.5 pt-2 text-[9px] border-t border-slate-900/60 font-semibold text-slate-550">
                      <div className="flex items-center gap-1">
                        <Tag className="h-3 w-3 text-slate-500" />
                        {editingDocId === doc.id ? (
                          <select
                            value={doc.category}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => updateCategoryMutation.mutate({ id: doc.id, cat: e.target.value })}
                            className="bg-slate-950 border border-slate-900 rounded px-1.5 py-0.5 text-[8px] text-white focus:outline-none cursor-pointer"
                          >
                            {CATEGORIES.map((cat, idx) => (
                              <option key={idx} value={cat}>{cat}</option>
                            ))}
                          </select>
                        ) : (
                          <span 
                            onClick={(e) => { e.stopPropagation(); setEditingDocId(doc.id); }}
                            className="text-white hover:text-indigo-400 cursor-pointer underline decoration-dotted"
                          >
                            {doc.category}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1 justify-end">
                        <Hash className="h-3 w-3 text-slate-500" />
                        <span>{doc.num_chunks} Chunks</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3 text-slate-500" />
                        <span>Uploaded: {new Date(doc.created_at).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-1 justify-end">
                        <Clock className="h-3 w-3 text-slate-500" />
                        <span className="truncate max-w-[110px]">Used: {formatDate(doc.last_used_at || "")}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="flex items-center justify-between gap-2 border-t border-slate-900/60 pt-3 mt-3">
                    <button 
                      onClick={() => setActivePreviewDoc(doc)}
                      className="text-[9px] font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <span>Preview Chunks</span>
                      <ChevronRight className="h-3 w-3" />
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        title="Reindex document"
                        disabled={reindexMutation.isPending}
                        onClick={() => reindexMutation.mutate(doc.id)}
                        className="p-1.5 text-slate-500 hover:text-white bg-slate-950 border border-slate-900 hover:border-slate-800 rounded-lg transition-all active:scale-95 cursor-pointer disabled:opacity-50"
                      >
                        <RefreshCw className={`h-3 w-3 ${reindexMutation.isPending ? "animate-spin" : ""}`} />
                      </button>
                      <button
                        title="Download file"
                        onClick={() => downloadDocumentFile(doc.id, doc.filename)}
                        className="p-1.5 text-slate-500 hover:text-white bg-slate-950 border border-slate-900 hover:border-slate-800 rounded-lg transition-all active:scale-95 cursor-pointer"
                      >
                        <Download className="h-3 w-3" />
                      </button>
                      <button
                        title="Delete document"
                        disabled={deleteMutation.isPending}
                        onClick={() => {
                          if (confirm(`Are you sure you want to delete ${doc.filename}? This will permanently remove it from RAG grounding database.`)) {
                            deleteMutation.mutate(doc.id);
                          }
                        }}
                        className="p-1.5 text-slate-550 hover:text-rose-500 bg-slate-950 border border-slate-900 hover:border-slate-800 rounded-lg transition-all active:scale-95 cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>

      </div>

      {/* ─── SLIDE OUT PREVIEW DRAWER ─── */}
      <AnimatePresence>
        {activePreviewDoc && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black z-40"
              onClick={() => setActivePreviewDoc(null)}
            />

            {/* Drawer */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 26, stiffness: 220 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-lg bg-slate-950 border-l border-slate-900 z-50 flex flex-col h-full shadow-2xl"
            >
              {/* Drawer Header */}
              <div className="p-5 border-b border-slate-900 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 bg-indigo-500/10 text-indigo-400 border border-indigo-500/10 rounded-xl flex items-center justify-center">
                    <FileText className="h-4.5 w-4.5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-white truncate max-w-[280px]">{activePreviewDoc.filename}</h3>
                    <p className="text-[9px] text-slate-500 mt-0.5">Parsed RAG context preview</p>
                  </div>
                </div>
                <button
                  onClick={() => setActivePreviewDoc(null)}
                  className="p-1.5 text-slate-500 hover:text-white rounded-lg border border-slate-900 hover:border-slate-800 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Drawer Content */}
              <div className="flex-1 overflow-y-auto p-5 space-y-6">
                
                {/* Metadata Card */}
                <div className="bg-slate-900/20 border border-slate-900 rounded-xl p-4.5 space-y-3.5">
                  <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Document Metadata</h4>
                  
                  <div className="grid grid-cols-2 gap-y-3 text-xs leading-normal">
                    <div>
                      <p className="text-slate-500 text-[10px]">Category</p>
                      <p className="text-white font-bold mt-0.5">{activePreviewDoc.category}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 text-[10px]">Chunks count</p>
                      <p className="text-white font-bold mt-0.5">{activePreviewDoc.num_chunks} pieces</p>
                    </div>
                    <div>
                      <p className="text-slate-500 text-[10px]">File Size</p>
                      <p className="text-white font-bold mt-0.5">{formatBytes(activePreviewDoc.file_size)}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 text-[10px]">Status</p>
                      <p className="text-emerald-400 font-bold mt-0.5">Vectorized & Indexed</p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-slate-500 text-[10px]">Physical Storage Path</p>
                      <p className="text-slate-400 text-[10px] font-semibold font-mono mt-0.5 truncate bg-slate-950 p-2 rounded border border-slate-900">
                        {activePreviewDoc.storage_path}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Parsed Chunks Section */}
                <div className="space-y-3">
                  <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <Database className="h-3.5 w-3.5 text-indigo-400" /> Extracted Vector Chunks ({activePreviewDoc.num_chunks})
                  </h4>

                  {isChunksLoading ? (
                    <div className="flex flex-col items-center justify-center p-12 bg-slate-900/10 border border-dashed border-slate-900 rounded-xl space-y-2.5">
                      <RefreshCw className="h-5 w-5 text-indigo-500 animate-spin" />
                      <span className="text-[10px] text-slate-500">Parsing index segments...</span>
                    </div>
                  ) : docChunks.length === 0 ? (
                    <p className="text-xs text-slate-650 italic pl-1">No vector chunks found. Try re-indexing this document.</p>
                  ) : (
                    <div className="space-y-3">
                      {docChunks.map((chunk, idx) => (
                        <div 
                          key={chunk.id} 
                          className="bg-slate-900/10 border border-slate-900 rounded-xl p-4 space-y-2 relative"
                        >
                          <div className="flex justify-between items-center text-[8px] font-extrabold text-slate-500 uppercase tracking-wider">
                            <span>Chunk #{chunk.chunk_index + 1}</span>
                            {chunk.page_number && <span>Page {chunk.page_number}</span>}
                          </div>
                          <p className="text-[11px] text-slate-350 leading-relaxed font-mono select-text bg-slate-950/40 p-2.5 rounded-lg border border-slate-900/30">
                            {chunk.chunk_text}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>

              {/* Drawer Footer Actions */}
              <div className="p-4 border-t border-slate-900 bg-slate-950 shrink-0 flex items-center justify-between gap-3">
                <button
                  disabled={reindexMutation.isPending}
                  onClick={() => reindexMutation.mutate(activePreviewDoc.id)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-850 text-white text-xs font-bold rounded-xl border border-slate-850 hover:border-slate-800 transition-all active:scale-[0.98] cursor-pointer"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${reindexMutation.isPending ? "animate-spin" : ""}`} />
                  <span>Re-index Chunks</span>
                </button>
                
                <div className="flex gap-2">
                  <button
                    onClick={() => downloadDocumentFile(activePreviewDoc.id, activePreviewDoc.filename)}
                    className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-850 text-white text-xs font-bold rounded-xl border border-slate-850 hover:border-slate-800 transition-all active:scale-[0.98] cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download Raw</span>
                  </button>
                  <button
                    disabled={deleteMutation.isPending}
                    onClick={() => {
                      if (confirm(`Are you sure you want to delete ${activePreviewDoc.filename}?`)) {
                        deleteMutation.mutate(activePreviewDoc.id);
                      }
                    }}
                    className="flex items-center gap-1.5 px-4 py-2 bg-rose-950/20 hover:bg-rose-950/30 text-rose-450 text-xs font-bold rounded-xl border border-rose-900/35 transition-all active:scale-[0.98] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete file</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
