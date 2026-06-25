"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { Activity } from "lucide-react";

export default function DashboardRedirectPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (user?.role === "admin" || user?.role === "super_admin") {
        router.replace("/admin/dashboard");
      } else {
        router.replace("/app/dashboard");
      }
    }
  }, [user, isLoading, router]);

  return (
    <div className="flex h-screen items-center justify-center bg-[#080C16]">
      <div className="flex flex-col items-center gap-3">
        <div className="h-10 w-10 bg-gradient-to-tr from-emerald-600 to-teal-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
          <Activity className="h-5 w-5 text-white animate-pulse" />
        </div>
        <span className="text-sm text-[#94A3B8]">Redirecting to your dashboard...</span>
      </div>
    </div>
  );
}
