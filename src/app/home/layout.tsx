"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import AppShell from "./components/AppShell";
import { getStoredToken } from "@/lib/authStorage";

export default function HomeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  // 🔹 Protect all /home/* pages
  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      router.replace("/login"); // redirect if not logged in
    }
  }, [router]);

  return <AppShell>{children}</AppShell>;
}
