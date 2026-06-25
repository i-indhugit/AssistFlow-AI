"use client";

import React, { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createTicket } from "@/services/tickets";
import { formatIndianRupees, formatIndianDate } from "@/lib/formatters";
import { 
  Package, 
  ChevronDown, 
  ChevronUp, 
  Truck, 
  Calendar, 
  CheckCircle2, 
  AlertTriangle, 
  Loader2, 
  X,
  CreditCard,
  ExternalLink,
  ShieldAlert,
  ArrowRight
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface OrderItem {
  name: string;
  qty: number;
  price: number;
}

interface Order {
  id: string;
  date: string;
  status: "Shipped" | "Delivered" | "Processing" | "Returned";
  deliveryDate: string;
  progress: number;
  items: OrderItem[];
  total: number;
  trackingNumber: string;
}

const INITIAL_ORDERS: Order[] = [
  {
    id: "54821",
    date: "2026-06-15",
    status: "Shipped",
    deliveryDate: "Tomorrow",
    progress: 75,
    items: [
      { name: "AssistFlow Smart Hub Pro", qty: 1, price: 12999 },
      { name: "USB-C Braided Cable (2m)", qty: 2, price: 1000 }
    ],
    total: 14999,
    trackingNumber: "DHL-98231-AS"
  },
  {
    id: "54631",
    date: "2026-05-12",
    status: "Delivered",
    deliveryDate: "3 days ago",
    progress: 100,
    items: [
      { name: "Noise Cancelling Wireless Headphones", qty: 1, price: 16499 }
    ],
    total: 16499,
    trackingNumber: "FEDEX-88319-XG"
  },
  {
    id: "54312",
    date: "2026-04-05",
    status: "Delivered",
    deliveryDate: "10/05/2026",
    progress: 100,
    items: [
      { name: "Mechanical Keyboard (Blue Switches)", qty: 1, price: 7499 },
      { name: "Ergonomic Memory Foam Wrist Rest", qty: 1, price: 1999 }
    ],
    total: 9498,
    trackingNumber: "UPS-01827-PL"
  }
];

export default function OrdersDashboard() {
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [refundOrder, setRefundOrder] = useState<Order | null>(null);
  const [refundReason, setRefundReason] = useState("defective");
  const [refundDetails, setRefundDetails] = useState("");
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const queryClient = useQueryClient();

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const toggleExpand = (id: string) => {
    setExpandedOrder(expandedOrder === id ? null : id);
  };

  // Mutation to create a refund ticket in database
  const refundMutation = useMutation({
    mutationFn: (vars: { title: string; question: string }) =>
      createTicket({ title: vars.title, customer_question: vars.question, priority: "high", category: "billing" }),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      showToast(`Refund request submitted successfully (Ticket #${data.id.substring(0, 8)}).`, "success");
      setRefundOrder(null);
      setRefundDetails("");
    },
    onError: () => {
      showToast("Failed to submit refund request support ticket.", "error");
    }
  });

  const handleRefundSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!refundOrder) return;

    const reasonLabels: Record<string, string> = {
      defective: "Item defective / malfunctioning",
      wrong_size: "Incorrect sizing / fit",
      incorrect_item: "Incorrect item received",
      not_needed: "No longer needed / remorse"
    };

    const title = `Refund Request: Order #${refundOrder.id}`;
    const question = `Customer Priya Sharma requested a refund for Order #${refundOrder.id}.
Reason: ${reasonLabels[refundReason] || refundReason}
Additional Details: ${refundDetails || "No additional details provided."}
Items in Order:
${refundOrder.items.map(item => `- ${item.name} (x${item.qty}) - ${formatIndianRupees(item.price)}`).join("\n")}
Total: ${formatIndianRupees(refundOrder.total)}`;

    refundMutation.mutate({ title, question });
  };

  const getStatusColor = (status: Order["status"]) => {
    switch (status) {
      case "Shipped": return "text-cyan-400 bg-cyan-500/10 border-cyan-500/20";
      case "Delivered": return "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
      case "Processing": return "text-amber-400 bg-amber-500/10 border-amber-500/20";
      case "Returned": return "text-red-400 bg-red-500/10 border-red-500/20";
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
      {/* Toast Alert */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.96 }}
            className={`fixed top-6 right-6 z-[9999] flex items-center gap-3 px-5 py-4 rounded-2xl shadow-2xl border backdrop-blur-md text-sm font-semibold max-w-md ${
              toast.type === "success"
                ? "bg-emerald-950/90 border-emerald-500/30 text-emerald-300"
                : "bg-red-950/90 border-red-500/30 text-red-300"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
            ) : (
              <AlertTriangle className="h-5 w-5 shrink-0 text-red-400" />
            )}
            <span>{toast.message}</span>
            <button onClick={() => setToast(null)} className="shrink-0 hover:opacity-75 ml-auto">
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
          My Orders & Purchases
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Monitor your shipment statuses, access delivery tracking details, and request invoices or returns.
        </p>
      </div>

      {/* Orders List */}
      <div className="space-y-6">
        {orders.map((order) => {
          const isExpanded = expandedOrder === order.id;
          return (
            <div 
              key={order.id} 
              className="bg-slate-900/30 border border-slate-900 rounded-2xl overflow-hidden hover:border-slate-800 transition-all duration-300 shadow-md"
            >
              {/* Card Header row */}
              <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 bg-slate-950/80 border border-slate-900 rounded-xl flex items-center justify-center text-indigo-400">
                    <Package className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      Order #{order.id}
                      <span className={`text-[10px] px-2.5 py-0.5 rounded-full border ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Placed on {formatIndianDate(order.date)}
                    </p>
                  </div>
                </div>

                {/* Status Telemetry */}
                <div className="flex flex-col md:items-end">
                  <span className="text-xs font-semibold text-slate-400">
                    {order.status === "Delivered" ? "Delivered" : "Expected Delivery"}
                  </span>
                  <span className="text-xs font-bold text-white mt-0.5 flex items-center gap-1.5">
                    {order.status === "Delivered" ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> : <Truck className="h-3.5 w-3.5 text-cyan-400" />}
                    {order.deliveryDate}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => toggleExpand(order.id)}
                    className="flex items-center gap-1.5 px-3 py-2 bg-slate-950/60 hover:bg-slate-900 border border-slate-850 hover:border-slate-800 text-xs font-bold text-slate-300 rounded-xl transition-all"
                  >
                    <span>Details</span>
                    {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </button>
                  <button
                    onClick={() => setRefundOrder(order)}
                    disabled={order.status === "Returned"}
                    className="px-4 py-2 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 border border-indigo-500/20 hover:border-indigo-500/30 text-xs font-bold rounded-xl transition-all disabled:opacity-50 disabled:pointer-events-none"
                  >
                    Request Refund
                  </button>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="px-6 pb-6">
                <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden relative">
                  <div 
                    className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500"
                    style={{ width: `${order.progress}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-slate-500 mt-2 font-semibold">
                  <span>Processing</span>
                  <span>Shipped</span>
                  <span>Out for Delivery</span>
                  <span>Delivered</span>
                </div>
              </div>

              {/* Expandable Order Detail Panel */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: "auto" }}
                    exit={{ height: 0 }}
                    className="overflow-hidden bg-slate-950/30 border-t border-slate-900/60"
                  >
                    <div className="p-6 space-y-6">
                      <div className="grid md:grid-cols-2 gap-8">
                        {/* Order Items Table */}
                        <div className="space-y-3">
                          <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Items Summary</h4>
                          <div className="space-y-2">
                            {order.items.map((item, idx) => (
                              <div key={idx} className="flex justify-between items-center text-xs p-3 bg-slate-950/80 border border-slate-900 rounded-xl">
                                <div className="font-semibold text-white">
                                  {item.name} <span className="text-slate-500 ml-1.5">x{item.qty}</span>
                                </div>
                                <div className="font-bold text-slate-300">{formatIndianRupees(item.price * item.qty)}</div>
                              </div>
                            ))}
                          </div>
                          <div className="flex justify-between items-center pt-2 px-2 text-xs font-bold">
                            <span className="text-slate-500">Order Total</span>
                            <span className="text-lg text-white">{formatIndianRupees(order.total)}</span>
                          </div>
                        </div>

                        {/* Order Metadata */}
                        <div className="space-y-4">
                          <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Logistics & Tracking</h4>
                          <div className="grid grid-cols-2 gap-4 text-xs">
                            <div className="p-3 bg-slate-950/80 border border-slate-900 rounded-xl">
                              <span className="text-[10px] text-slate-500 block">Tracking Service</span>
                              <span className="font-bold text-white mt-1 block flex items-center gap-1.5">
                                {order.trackingNumber.split("-")[0]} 
                                <ExternalLink className="h-3 w-3 text-indigo-400 cursor-pointer" />
                              </span>
                            </div>
                            <div className="p-3 bg-slate-950/80 border border-slate-900 rounded-xl">
                              <span className="text-[10px] text-slate-500 block">Tracking ID</span>
                              <span className="font-bold text-white mt-1 block">{order.trackingNumber}</span>
                            </div>
                          </div>

                          <div className="p-4 bg-emerald-500/5 border border-emerald-500/15 rounded-xl text-xs text-slate-400 flex items-start gap-2.5">
                            <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400 shrink-0 mt-0.5" />
                            <div>
                              <strong className="text-white">Eligible for Lifetime Warranty coverage</strong>
                              <p className="mt-0.5 leading-relaxed text-[11px] text-slate-500">
                                This hardware purchase is covered under our 1-year replacement warranty policy. Contact support to file claims.
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* Refund Request modal */}
      <AnimatePresence>
        {refundOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setRefundOrder(null)}
            />

            {/* Modal Body */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.2 }}
              className="relative w-full max-w-lg bg-slate-950 border border-slate-900 rounded-2xl shadow-2xl overflow-hidden z-10"
            >
              <div className="p-6 border-b border-slate-900 flex justify-between items-center bg-slate-900/10">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-5 w-5 text-indigo-400" />
                  <h3 className="text-md font-bold text-white">Request Refund for Order #{refundOrder.id}</h3>
                </div>
                <button 
                  onClick={() => setRefundOrder(null)}
                  className="h-8 w-8 rounded-lg hover:bg-slate-900 border border-transparent hover:border-slate-800 flex items-center justify-center text-slate-400 hover:text-white transition-all"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleRefundSubmit} className="p-6 space-y-5">
                <div>
                  <label htmlFor="reason" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    Reason for Return / Refund
                  </label>
                  <select
                    id="reason"
                    value={refundReason}
                    onChange={(e) => setRefundReason(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-900 rounded-xl py-3 px-4 text-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all"
                  >
                    <option value="defective">Item defective / malfunctioning</option>
                    <option value="wrong_size">Incorrect sizing / fit</option>
                    <option value="incorrect_item">Incorrect item received</option>
                    <option value="not_needed">No longer needed / remorse</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="details" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    Describe the Issue (Optional)
                  </label>
                  <textarea
                    id="details"
                    rows={4}
                    value={refundDetails}
                    onChange={(e) => setRefundDetails(e.target.value)}
                    placeholder="Provide details on the defect or why you wish to return this item..."
                    className="w-full bg-slate-950 border border-slate-900 rounded-xl py-3 px-4 text-slate-200 text-xs placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all resize-none"
                  />
                </div>

                <div className="flex items-center justify-between border-t border-slate-900 pt-4 mt-2">
                  <div className="flex items-center gap-1 text-[11px] text-slate-500">
                    <CreditCard className="h-4 w-4" />
                    <span>Refunds process in 3-5 business days.</span>
                  </div>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setRefundOrder(null)}
                      className="px-4 py-2.5 rounded-xl border border-slate-900 text-slate-400 hover:text-white hover:bg-slate-900 text-xs font-bold transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={refundMutation.isPending}
                      className="flex items-center gap-1.5 px-5 py-2.5 bg-gradient-to-r from-primary to-secondary text-white text-xs font-bold rounded-xl transition-all disabled:opacity-50 shadow-md shadow-primary/10 active:scale-95 cursor-pointer"
                    >
                      {refundMutation.isPending ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Submitting...
                        </>
                      ) : (
                        <>
                          Submit Refund
                          <ArrowRight className="h-3.5 w-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
