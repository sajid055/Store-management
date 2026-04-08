"use client";

import { createContext, useContext, useState, ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  clearAuthSession,
  getStoredUserRaw,
  persistUserForCurrentSession,
} from "@/lib/authStorage";

interface AuthContextType {
  user: { email: string } | null;
  login: (user: { email: string }) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<{ email: string } | null>(() => {
    const stored = getStoredUserRaw();
    if (!stored) return null;

    try {
      return JSON.parse(stored) as { email: string };
    } catch {
      return null;
    }
  });
  const router = useRouter();

  const login = (userData: { email: string }) => {
    persistUserForCurrentSession(userData);
    setUser(userData);
    router.push("/home"); // redirect after login
  };

  const logout = () => {
    clearAuthSession();
    setUser(null);
    router.push("/login"); // redirect after logout
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
