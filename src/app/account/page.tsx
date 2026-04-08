"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { User, Mail, Shield, Calendar } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import AppShell from "../home/components/AppShell";
import {
  AUTH_USER_UPDATED_EVENT,
  clearAuthSession,
  persistUserForCurrentSession,
} from "@/lib/authStorage";

interface UserType {
  id?: string;
  name?: string;
  email?: string;
  role?: string;
  avatar?: string;
  createdAt?: string;
}

export default function AccountPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<UserType | null>(null);

  useEffect(() => {
    const fetchAccount = async () => {
      try {
        const res = await fetch("/api/account/me", { cache: "no-store" });
        const data = (await res.json()) as { user?: UserType; error?: string };

        if (!res.ok || !data.user) {
          if (res.status === 401) {
            clearAuthSession();
            window.dispatchEvent(new CustomEvent(AUTH_USER_UPDATED_EVENT));
            router.replace("/login");
          }
          return;
        }

        setUser(data.user);
        persistUserForCurrentSession(data.user);
        window.dispatchEvent(new CustomEvent(AUTH_USER_UPDATED_EVENT));
      } catch {
        // Keep UI stable with fallback values on transient network errors.
      } finally {
        setLoading(false);
      }
    };

    fetchAccount();
  }, [router]);

  const getInitials = () => {
    if (user?.name) return user.name.slice(0, 2).toUpperCase();
    if (user?.email) return user.email.slice(0, 2).toUpperCase();
    return "U";
  };

  return (
    <AppShell>
      <div className="h-full min-h-0 overflow-auto space-y-6">
        <h1 className="text-xl font-semibold md:text-2xl">My Account</h1>

        <Card className="bg-[#111827] border-none">
          <CardHeader className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <Avatar className="h-14 w-14 sm:h-16 sm:w-16">
              {user?.avatar ? (
                <AvatarImage src={user.avatar} alt="Profile" />
              ) : (
                <AvatarFallback className="bg-slate-700 text-white text-lg">
                  {getInitials()}
                </AvatarFallback>
              )}
            </Avatar>

            <div>
              <CardTitle className="text-white">
                {loading ? "Loading..." : user?.name || "Unnamed User"}
              </CardTitle>
              <p className="text-sm text-gray-400 break-all">
                {loading ? "Please wait..." : user?.email || "-"}
              </p>
            </div>
          </CardHeader>
        </Card>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Card className="bg-[#111827] border-none">
            <CardHeader>
              <CardTitle className="text-white">Account Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-gray-300">
              <div className="flex items-center gap-3">
                <User className="h-4 w-4 text-gray-400" />
                <span>{loading ? "..." : user?.name || "-"}</span>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-gray-400" />
                <span className="break-all">{loading ? "..." : user?.email || "-"}</span>
              </div>

              <div className="flex items-center gap-3">
                <Shield className="h-4 w-4 text-gray-400" />
                <span>{user?.role || "User"}</span>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#111827] border-none">
            <CardHeader>
              <CardTitle className="text-white">Account Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-gray-300">
              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 text-gray-400" />
                <span>
                  Joined{" "}
                  {loading
                    ? "..."
                    : user?.createdAt
                      ? new Date(user.createdAt).toLocaleDateString()
                      : "-"}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
