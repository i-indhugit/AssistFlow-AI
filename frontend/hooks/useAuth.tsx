"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";
import api from "@/services/api";
import { User, AuthResponse } from "@/types/auth";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isForbidden: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, fullName: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const PUBLIC_ROUTES = ["/", "/login", "/register", "/admin/login"];

import { Shield, Activity, LogOut } from "lucide-react";

function ForbiddenUI({ logout }: { logout: () => void }) {
  return (
    <div className="min-h-screen bg-[#080C16] text-white flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">
      {/* Background spots */}
      <div className="absolute top-1/4 left-1/4 w-[300px] h-[300px] bg-red-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0c1324_1px,transparent_1px),linear-gradient(to_bottom,#0c1324_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none opacity-20" />
      
      <div className="relative rounded-3xl border border-white/5 bg-slate-950/25 p-8 md:p-12 shadow-2xl backdrop-blur-xl max-w-md w-full text-center space-y-6">
        <div className="h-16 w-16 bg-red-500/10 border border-red-500/20 text-red-500 rounded-2xl flex items-center justify-center mx-auto">
          <Shield className="h-8 w-8" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-extrabold tracking-tight">403 Forbidden</h1>
          <p className="text-slate-450 text-xs leading-relaxed font-semibold">
            Access Denied: You do not have the required permissions to view this portal. Admins and Customers are strictly separated.
          </p>
        </div>
        <div className="pt-4 flex flex-col gap-3">
          <button
            onClick={() => { window.location.href = "/dashboard"; }}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg transition-all cursor-pointer font-semibold"
          >
            Go to My Dashboard
          </button>
          <button
            onClick={logout}
            className="w-full py-3 bg-slate-900 border border-white/5 hover:bg-slate-850 text-slate-350 text-xs font-bold rounded-xl transition-all cursor-pointer font-semibold"
          >
            Sign Out & Switch Account
          </button>
        </div>
        <div className="pt-6 border-t border-white/5 text-[9px] text-slate-500 font-extrabold uppercase tracking-widest">
          AssistFlow AI Safety Guard
        </div>
      </div>
    </div>
  );
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isForbidden, setIsForbidden] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  // Load user profile on startup using token from localStorage
  useEffect(() => {
    async function loadUser() {
      const token = localStorage.getItem("token");
      if (!token) {
        setIsForbidden(false);
        setIsLoading(false);
        // If the path is not a public route, redirect to login
        if (!PUBLIC_ROUTES.includes(pathname)) {
          router.push("/login");
        }
        return;
      }

      try {
        const response = await api.get<User>("/api/auth/me");
        const userData = response.data;
        setUser(userData);

        // Path protection checks
        const isAdmin = userData.role === "admin" || userData.role === "super_admin";
        if (isAdmin) {
          if (pathname.startsWith("/app")) {
            localStorage.removeItem("token");
            setUser(null);
            setIsForbidden(false);
            router.push("/login?error=forbidden");
            return;
          } else {
            setIsForbidden(false);
            if (pathname.startsWith("/customer") || pathname === "/dashboard" || pathname === "/" || pathname === "/login" || pathname === "/register" || pathname === "/admin/login") {
              router.push("/admin/dashboard");
            }
          }
        } else {
          if (pathname.startsWith("/admin")) {
            localStorage.removeItem("token");
            setUser(null);
            setIsForbidden(false);
            router.push("/login?error=forbidden");
            return;
          } else {
            setIsForbidden(false);
            if (pathname === "/dashboard" || pathname === "/" || pathname === "/login" || pathname === "/register" || pathname.startsWith("/customer")) {
              router.push("/app/dashboard");
            }
          }
        }
      } catch (error) {
        console.error("Failed to load user:", error);
        localStorage.removeItem("token");
        setUser(null);
        setIsForbidden(false);
        if (!PUBLIC_ROUTES.includes(pathname)) {
          router.push("/login");
        }
      } finally {
        setIsLoading(false);
      }
    }

    loadUser();
  }, [pathname, router]);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    setIsForbidden(false);
    try {
      const response = await api.post<AuthResponse>("/api/auth/login", { email, password });
      const { access_token, user: userData } = response.data;
      localStorage.setItem("token", access_token);
      setUser(userData);
      
      if (userData.role === "admin" || userData.role === "super_admin") {
        router.push("/admin/dashboard");
      } else {
        router.push("/app/dashboard");
      }
    } catch (error) {
      setUser(null);
      const err = error as { response?: { data?: { detail?: string } } };
      throw err.response?.data?.detail || "Invalid email or password";
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (email: string, password: string, fullName: string) => {
    setIsLoading(true);
    setIsForbidden(false);
    try {
      await api.post("/api/auth/register", {
        email,
        password,
        full_name: fullName,
        role: "customer",
      });
      // Automatically login user after registration
      await login(email, password);
    } catch (error) {
      const err = error as { response?: { data?: { detail?: string } } };
      throw err.response?.data?.detail || "Registration failed. Please try again.";
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
    setIsForbidden(false);
    router.push("/login");
  };

  if (isForbidden) {
    return <ForbiddenUI logout={logout} />;
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isForbidden,
        login,
        register,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
