"use client";

import React, { useState } from "react";
import { 
  DollarSign, 
  Truck, 
  RefreshCw, 
  Award, 
  CreditCard, 
  User as UserIcon,
  Search,
  BookOpen,
  ArrowRight,
  Info,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  ShieldCheck,
  Bot
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Article {
  title: string;
  answer: string;
}

interface HelpCategory {
  id: string;
  label: string;
  icon: React.ElementType;
  color: string;
  description: string;
  articles: Article[];
}

const HELP_CATEGORIES: HelpCategory[] = [
  {
    id: "refunds",
    label: "Refunds",
    icon: DollarSign,
    color: "#10B981", // Emerald
    description: "Policy windows, processing delays, and refund statuses.",
    articles: [
      {
        title: "How long do refunds take to process?",
        answer: "Refunds are processed back to your original payment method in 3 to 5 business days from when the refund is approved. You will receive an automated email confirmation once completed."
      },
      {
        title: "Can I receive my refund on a different credit card?",
        answer: "For security reasons, refunds can only be sent back to the exact payment method used to place the original order. If your card has expired or been replaced, your bank will automatically route the credit to your active account."
      },
      {
        title: "Is shipping refundable?",
        answer: "Standard shipping fees are non-refundable unless the return is due to a product defect, transit damage, or an error made by our logistics team."
      }
    ]
  },
  {
    id: "shipping",
    label: "Shipping",
    icon: Truck,
    color: "#3B82F6", // Blue
    description: "Tracking shipments, delivery windows, and courier information.",
    articles: [
      {
        title: "How do I track my shipped packages?",
        answer: "You can track your order directly in the 'My Orders' tab. Each active shipment features a status progress tracker and DHL/FedEx tracking codes."
      },
      {
        title: "Do you ship internationally?",
        answer: "Yes, we ship to over 150 countries. International transit times typically range between 7 and 14 business days depending on customs procedures in your country."
      },
      {
        title: "My package is delayed, what should I do?",
        answer: "If your shipment is delayed past the expected delivery date, please allow 2 additional business days for carrier updates. If the status remains unchanged, open a support ticket to initiate a tracer."
      }
    ]
  },
  {
    id: "returns",
    label: "Returns",
    icon: RefreshCw,
    color: "#8B5CF6", // Purple
    description: "Initiating returns, policy windows, and label printing.",
    articles: [
      {
        title: "What is your return window?",
        answer: "We offer a 30-day return window from the date of delivery. Items must be returned in their original packaging and in unused condition to qualify for a full refund."
      },
      {
        title: "How do I print a return label?",
        answer: "Locate the order in the 'My Orders' tab and click 'Request Refund'. Upon submission, a printable return shipping label will be generated and sent to your email."
      },
      {
        title: "Are return shipping costs covered?",
        answer: "Yes! We provide free return shipping labels for all domestic purchases returned within our 30-day window."
      }
    ]
  },
  {
    id: "warranty",
    label: "Warranty",
    icon: Award,
    color: "#EF4444", // Red
    description: "Device registrations, coverage terms, and replacement claims.",
    articles: [
      {
        title: "How do I register my device warranty?",
        answer: "Your hardware device is automatically registered under warranty upon shipment. No additional forms or registrations are required."
      },
      {
        title: "What is covered under the hardware warranty?",
        answer: "Our 1-year warranty covers all mechanical and electrical defects. It does not cover accidental damage, drops, water exposure, or unauthorized modifications."
      },
      {
        title: "How do I file a warranty replacement claim?",
        answer: "Raise a support ticket specifying your purchase order number and the product defect, and our warranty department will coordinate a replacement."
      }
    ]
  },
  {
    id: "billing",
    label: "Billing",
    icon: CreditCard,
    color: "#F59E0B", // Amber
    description: "Payment methods, invoices, and subscription pricing.",
    articles: [
      {
        title: "How do I update my credit card?",
        answer: "Select 'Account Status' or profile settings to update your default payment options securely via our PCI-compliant Stripe portal."
      },
      {
        title: "Why is there a pending charge on my account?",
        answer: "Occasionally a temporary card authorization hold is placed at checkout. This hold is released by your bank within 2-3 business days and is not an actual charge."
      },
      {
        title: "Where can I download my PDF invoice?",
        answer: "Select the specific order from the 'My Orders' tab, and click the 'Download Invoice' link located inside the order details panel."
      }
    ]
  },
  {
    id: "account",
    label: "Account Help",
    icon: UserIcon,
    color: "#06B6D4", // Cyan
    description: "Profile edits, security settings, and data privacy.",
    articles: [
      {
        title: "How do I change my account email?",
        answer: "For security reasons, changing your primary email address requires a support agent to verify your identity. Please open a ticket under the Account Help category."
      },
      {
        title: "How do I enable Two-Factor Authentication (2FA)?",
        answer: "Go to your account profile settings, toggle Multi-Factor Authentication, and scan the QR code with your authenticator app (Google Authenticator or Duo)."
      },
      {
        title: "How do I request full account data deletion?",
        answer: "You can request full data deletion in compliance with GDPR/CCPA by filing a formal request ticket under the 'Account Help' category."
      }
    ]
  }
];

interface KnowledgeHubProps {
  onNavigateToChat?: (query: string) => void;
  // Keep old props for backwards compatibility to prevent compile errors
  documents?: unknown[];
  onDelete?: (id: string) => void;
  onReindex?: (id: string) => void;
  isDeleting?: boolean;
  isReindexing?: boolean;
}

export default function KnowledgeHub({ onNavigateToChat }: KnowledgeHubProps) {
  const [selectedCatId, setSelectedCatId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedArticleIdx, setExpandedArticleIdx] = useState<number | null>(null);

  const selectedCategory = HELP_CATEGORIES.find(c => c.id === selectedCatId);

  // Filter articles based on search query
  const getFilteredArticles = () => {
    if (!searchQuery.trim()) return [];
    
    const results: Array<{ categoryLabel: string; categoryId: string; color: string; article: Article }> = [];
    HELP_CATEGORIES.forEach(cat => {
      cat.articles.forEach(art => {
        if (
          art.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          art.answer.toLowerCase().includes(searchQuery.toLowerCase())
        ) {
          results.push({
            categoryLabel: cat.label,
            categoryId: cat.id,
            color: cat.color,
            article: art
          });
        }
      });
    });
    return results;
  };

  const filteredResults = getFilteredArticles();

  const handleAskAI = (prompt: string) => {
    if (onNavigateToChat) {
      onNavigateToChat(prompt);
    } else {
      localStorage.setItem("pendingPrompt", prompt);
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-900 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
            Customer Help Center
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Browse official policies, warranties, billing guides, or resolve questions instantly.
          </p>
        </div>
        <div className="relative w-full md:w-80 shrink-0">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setSelectedCatId(null); }}
            placeholder="Search help articles..."
            className="w-full bg-slate-950/80 border border-slate-900 focus:border-indigo-500/50 hover:border-slate-850 rounded-xl py-3 pl-10 pr-4 text-xs text-white placeholder-slate-600 focus:outline-none transition-all"
          />
          <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-600" />
        </div>
      </div>

      {/* Search Results Pane */}
      {searchQuery.trim() !== "" ? (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Search Results ({filteredResults.length})
            </h3>
            <button 
              onClick={() => setSearchQuery("")}
              className="text-xs text-slate-500 hover:text-white font-semibold"
            >
              Clear Search
            </button>
          </div>

          {filteredResults.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-900 p-12 text-center max-w-xl mx-auto space-y-4">
              <HelpCircle className="h-8 w-8 text-slate-700 mx-auto" />
              <div>
                <p className="text-sm font-semibold text-slate-400">No matching help articles found</p>
                <p className="text-xs text-slate-600 mt-1">We couldn&apos;t find an exact match for &quot;{searchQuery}&quot;.</p>
              </div>
              <button
                onClick={() => handleAskAI(searchQuery)}
                className="flex items-center gap-1.5 px-5 py-2.5 bg-gradient-to-r from-primary to-secondary text-white text-xs font-bold rounded-xl shadow-md mx-auto hover:opacity-95 active:scale-95 transition-all cursor-pointer"
              >
                <Bot className="h-4 w-4" />
                Ask our AI Support Assistant
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredResults.map((res, idx) => (
                <div 
                  key={idx} 
                  className="bg-slate-900/20 border border-slate-900 rounded-2xl p-5 hover:border-slate-800 transition-all space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <span 
                      className="text-[9px] font-bold px-2 py-0.5 rounded-full border"
                      style={{ borderColor: `${res.color}25`, backgroundColor: `${res.color}10`, color: res.color }}
                    >
                      {res.categoryLabel}
                    </span>
                    <h4 className="text-xs font-extrabold text-white pt-1">{res.article.title}</h4>
                    <p className="text-xs text-slate-400 leading-relaxed">{res.article.answer}</p>
                  </div>
                  <button
                    onClick={() => handleAskAI(res.article.title)}
                    className="text-[10px] text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1 mt-2 self-start"
                  >
                    <span>Still need help? Ask AI</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Regular Categories & Articles Grid */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* 1. Category Cards List */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {HELP_CATEGORIES.map((cat) => {
              const isSelected = selectedCatId === cat.id;
              const CatIcon = cat.icon;

              return (
                <motion.button
                  key={cat.id}
                  whileHover={{ scale: 1.01, y: -1 }}
                  onClick={() => { setSelectedCatId(cat.id); setExpandedArticleIdx(null); }}
                  className={`rounded-2xl p-5 border text-left cursor-pointer transition-all duration-200 relative overflow-hidden h-36 ${
                    isSelected 
                      ? "ring-2 ring-primary border-primary" 
                      : "hover:border-slate-800 bg-slate-900/30"
                  }`}
                  style={{
                    borderColor: isSelected ? cat.color : "var(--border)",
                    boxShadow: isSelected ? `0 0 15px ${cat.color}15` : "none"
                  }}
                >
                  <div 
                    className="absolute top-0 right-0 w-16 h-16 rounded-full blur-2xl pointer-events-none opacity-10" 
                    style={{ backgroundColor: cat.color }}
                  />

                  <div 
                    className="h-10 w-10 rounded-xl flex items-center justify-center border border-white/5"
                    style={{ backgroundColor: `${cat.color}15`, color: cat.color }}
                  >
                    <CatIcon className="h-5 w-5" />
                  </div>

                  <div className="mt-4">
                    <h4 className="text-sm font-extrabold text-white">{cat.label}</h4>
                    <p className="text-[10px] text-slate-500 mt-1 font-semibold leading-normal">
                      {cat.description}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* 2. Articles Side Panel */}
          <div className="lg:col-span-5">
            <AnimatePresence mode="wait">
              {selectedCategory ? (
                <motion.div
                  key={selectedCategory.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="rounded-2xl border border-slate-900 bg-slate-900/30 p-5 space-y-4"
                >
                  {/* Category Header */}
                  <div className="flex items-center justify-between pb-3 border-b border-slate-900">
                    <div className="flex items-center gap-2.5">
                      <div 
                        className="h-8 w-8 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: `${selectedCategory.color}15`, color: selectedCategory.color }}
                      >
                        <selectedCategory.icon className="h-4.5 w-4.5" />
                      </div>
                      <h4 className="text-xs font-bold text-white">{selectedCategory.label} FAQs</h4>
                    </div>
                    <button 
                      onClick={() => setSelectedCatId(null)}
                      className="text-[10px] font-bold text-slate-500 hover:text-white"
                    >
                      Clear Selection
                    </button>
                  </div>

                  {/* Articles List */}
                  <div className="space-y-2.5">
                    {selectedCategory.articles.map((art, idx) => {
                      const isExpanded = expandedArticleIdx === idx;
                      return (
                        <div 
                          key={idx}
                          className="bg-slate-950/60 border border-slate-900 rounded-xl overflow-hidden transition-all text-xs"
                        >
                          <button
                            onClick={() => setExpandedArticleIdx(isExpanded ? null : idx)}
                            className="w-full flex items-center justify-between p-4 font-semibold text-slate-350 hover:text-white text-left transition-colors"
                          >
                            <span>{art.title}</span>
                            {isExpanded ? <ChevronUp className="h-4 w-4 shrink-0 ml-4" /> : <ChevronDown className="h-4 w-4 shrink-0 ml-4" />}
                          </button>
                          
                          <AnimatePresence initial={false}>
                            {isExpanded && (
                              <motion.div
                                initial={{ height: 0 }}
                                animate={{ height: "auto" }}
                                exit={{ height: 0 }}
                                className="overflow-hidden border-t border-slate-900/50"
                              >
                                <div className="p-4 space-y-4 text-slate-400 leading-relaxed">
                                  <p>{art.answer}</p>
                                  <button
                                    onClick={() => handleAskAI(art.title)}
                                    className="text-[10px] text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1 pt-1.5 self-start"
                                  >
                                    <span>Still need help? Ask AI</span>
                                    <ArrowRight className="h-3 w-3" />
                                  </button>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>

                  {/* Grounding and Trust notice */}
                  <div className="flex items-start gap-2.5 p-3.5 bg-emerald-500/5 border border-emerald-500/10 rounded-xl text-[10px] text-slate-400">
                    <ShieldCheck className="h-4.5 w-4.5 text-emerald-400 shrink-0" />
                    <p className="leading-relaxed">
                      All articles are sourced directly from current company documentation.
                    </p>
                  </div>
                </motion.div>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-900 p-8 text-center flex flex-col items-center justify-center h-full min-h-[300px] text-slate-500">
                  <Info className="h-8 w-8 text-slate-700 animate-pulse mb-3" />
                  <p className="text-xs font-semibold">Help Center Panel</p>
                  <p className="text-[10px] text-slate-650 mt-1.5 max-w-xs leading-relaxed">
                    Select a category on the left to see helpful FAQ articles, or search for your questions directly above.
                  </p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
}
